import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/prisma";
import { signupSchema } from "@/lib/auth-schemas";

const DEFAULT_INTEGRATIONS = [
  { type: "WEB_CHAT" as const, status: "CONNECTED" as const },
  { type: "WHATSAPP" as const, status: "NOT_CONNECTED" as const },
  { type: "GOOGLE_CALENDAR" as const, status: "NOT_CONNECTED" as const },
];

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = signupSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const { name, email, password, companyName } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 },
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.$transaction(async (tx) => {
    const tenant = await tx.tenant.create({
      data: { name: companyName },
    });

    await tx.user.create({
      data: {
        tenantId: tenant.id,
        name,
        email: normalizedEmail,
        passwordHash,
        role: "OWNER",
      },
    });

    await tx.agentSettings.create({
      data: {
        tenantId: tenant.id,
        agentName: "AI Employee",
      },
    });

    await tx.integration.createMany({
      data: DEFAULT_INTEGRATIONS.map((integration) => ({
        tenantId: tenant.id,
        ...integration,
      })),
    });

    await tx.auditLog.create({
      data: {
        tenantId: tenant.id,
        action: "TENANT_CREATED",
        entity: "Tenant",
        entityId: tenant.id,
      },
    });
  });

  return NextResponse.json({ success: true }, { status: 201 });
}
