import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { leadInputSchema, LEAD_SOURCES, LEAD_STATUSES } from "@/lib/lead-schema";
import { calculateLeadScore } from "@/lib/lead-scoring";
import { findOrCreateCustomer } from "@/lib/customers";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const source = searchParams.get("source");
  const q = searchParams.get("q")?.trim();

  const leads = await prisma.lead.findMany({
    where: {
      tenantId: session.user.tenantId,
      ...(status && LEAD_STATUSES.includes(status as (typeof LEAD_STATUSES)[number])
        ? { status: status as (typeof LEAD_STATUSES)[number] }
        : {}),
      ...(source && LEAD_SOURCES.includes(source as (typeof LEAD_SOURCES)[number])
        ? { source: source as (typeof LEAD_SOURCES)[number] }
        : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { phone: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ leads });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = leadInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const tenantId = session.user.tenantId;

  const customer = await findOrCreateCustomer(tenantId, {
    name: data.name,
    phone: data.phone,
    email: data.email,
  });

  const score = calculateLeadScore(data);

  const lead = await prisma.lead.create({
    data: {
      tenantId,
      customerId: customer?.id,
      name: data.name || null,
      phone: data.phone || null,
      email: data.email || null,
      source: data.source,
      interestedService: data.interestedService || null,
      customerIntent: data.customerIntent || null,
      askedAboutPricing: data.askedAboutPricing,
      matchesTargetProfile: data.matchesTargetProfile,
      appointmentStatus: data.appointmentStatus || null,
      status: data.status,
      notes: data.notes || null,
      assignedEmployeeId: data.assignedEmployeeId || null,
      score,
      lastInteractionAt: new Date(),
    },
  });

  await prisma.auditLog.create({
    data: {
      tenantId,
      userId: session.user.id,
      action: "LEAD_CREATED",
      entity: "Lead",
      entityId: lead.id,
    },
  });

  return NextResponse.json({ lead }, { status: 201 });
}
