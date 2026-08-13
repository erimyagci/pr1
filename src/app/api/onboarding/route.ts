import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { onboardingSchema } from "@/lib/onboarding-schema";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = onboardingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const { company, agent } = parsed.data;
  const tenantId = session.user.tenantId;

  const businessHours = Object.fromEntries(
    company.businessDays.map((day) => [
      day,
      { open: company.openTime, close: company.closeTime, closed: false },
    ]),
  );

  await prisma.$transaction([
    prisma.tenant.update({
      where: { id: tenantId },
      data: {
        name: company.companyName,
        industry: company.industry,
        website: company.website || null,
        phone: company.phone || null,
        email: company.email || null,
        address: company.address || null,
        timezone: company.timezone,
        businessHours,
        onboardingCompleted: true,
      },
    }),
    prisma.agentSettings.upsert({
      where: { tenantId },
      update: {
        agentName: agent.agentName,
        tone: agent.tone,
        language: agent.language,
        servicesDescription: agent.servicesDescription,
        targetCustomerDescription: agent.targetCustomerDescription,
        handoffInstructions: agent.handoffInstructions || null,
      },
      create: {
        tenantId,
        agentName: agent.agentName,
        tone: agent.tone,
        language: agent.language,
        servicesDescription: agent.servicesDescription,
        targetCustomerDescription: agent.targetCustomerDescription,
        handoffInstructions: agent.handoffInstructions || null,
      },
    }),
    prisma.auditLog.create({
      data: {
        tenantId,
        userId: session.user.id,
        action: "ONBOARDING_COMPLETED",
        entity: "Tenant",
        entityId: tenantId,
      },
    }),
  ]);

  return NextResponse.json({ success: true });
}
