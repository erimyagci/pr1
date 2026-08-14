import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { leadUpdateSchema } from "@/lib/lead-schema";
import { calculateLeadScore } from "@/lib/lead-scoring";
import { findOrCreateCustomer } from "@/lib/customers";

async function getTenantScopedLead(id: string, tenantId: string) {
  const lead = await prisma.lead.findFirst({ where: { id, tenantId } });
  return lead;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const lead = await getTenantScopedLead(id, session.user.tenantId);
  if (!lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  return NextResponse.json({ lead });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const tenantId = session.user.tenantId;

  const existing = await getTenantScopedLead(id, tenantId);
  if (!existing) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = leadUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const data = parsed.data;

  const merged = {
    name: data.name !== undefined ? data.name || null : existing.name,
    phone: data.phone !== undefined ? data.phone || null : existing.phone,
    email: data.email !== undefined ? data.email || null : existing.email,
    interestedService:
      data.interestedService !== undefined
        ? data.interestedService || null
        : existing.interestedService,
    customerIntent:
      data.customerIntent !== undefined ? data.customerIntent || null : existing.customerIntent,
    askedAboutPricing: data.askedAboutPricing ?? existing.askedAboutPricing,
    appointmentStatus:
      data.appointmentStatus !== undefined
        ? data.appointmentStatus || null
        : existing.appointmentStatus,
    matchesTargetProfile: data.matchesTargetProfile ?? existing.matchesTargetProfile,
  };

  let customerId = existing.customerId;
  if (data.phone !== undefined || data.email !== undefined) {
    const customer = await findOrCreateCustomer(tenantId, {
      name: merged.name,
      phone: merged.phone,
      email: merged.email,
    });
    customerId = customer?.id ?? customerId;
  }

  const score = calculateLeadScore(merged);

  const lead = await prisma.lead.update({
    where: { id },
    data: {
      ...merged,
      customerId,
      source: data.source ?? existing.source,
      status: data.status ?? existing.status,
      notes: data.notes !== undefined ? data.notes || null : existing.notes,
      assignedEmployeeId:
        data.assignedEmployeeId !== undefined
          ? data.assignedEmployeeId || null
          : existing.assignedEmployeeId,
      score,
      lastInteractionAt: new Date(),
    },
  });

  await prisma.auditLog.create({
    data: {
      tenantId,
      userId: session.user.id,
      action: "LEAD_UPDATED",
      entity: "Lead",
      entityId: lead.id,
    },
  });

  return NextResponse.json({ lead });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const tenantId = session.user.tenantId;

  const existing = await getTenantScopedLead(id, tenantId);
  if (!existing) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  await prisma.lead.delete({ where: { id } });

  await prisma.auditLog.create({
    data: {
      tenantId,
      userId: session.user.id,
      action: "LEAD_DELETED",
      entity: "Lead",
      entityId: id,
    },
  });

  return NextResponse.json({ success: true });
}
