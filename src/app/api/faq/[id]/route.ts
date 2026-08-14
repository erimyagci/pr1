import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { faqInputSchema } from "@/lib/kb-schema";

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

  const existing = await prisma.faqItem.findFirst({ where: { id, tenantId } });
  if (!existing) {
    return NextResponse.json({ error: "FAQ item not found" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = faqInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const faqItem = await prisma.faqItem.update({
    where: { id },
    data: { question: parsed.data.question, answer: parsed.data.answer },
  });

  return NextResponse.json({ faqItem });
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

  const existing = await prisma.faqItem.findFirst({ where: { id, tenantId } });
  if (!existing) {
    return NextResponse.json({ error: "FAQ item not found" }, { status: 404 });
  }

  await prisma.faqItem.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
