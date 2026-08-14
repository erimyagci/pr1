import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { newConversationSchema } from "@/lib/conversation-schema";
import { findOrCreateCustomer } from "@/lib/customers";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const conversations = await prisma.conversation.findMany({
    where: { tenantId: session.user.tenantId },
    include: {
      customer: true,
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: [{ lastMessageAt: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ conversations });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = newConversationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const { channel, customerName, customerPhone, customerEmail, initialMessage } = parsed.data;
  const tenantId = session.user.tenantId;

  const customer = await findOrCreateCustomer(tenantId, {
    name: customerName,
    phone: customerPhone,
    email: customerEmail,
  });

  const now = new Date();

  const conversation = await prisma.conversation.create({
    data: {
      tenantId,
      customerId: customer?.id,
      channel,
      status: "AI",
      stage: "GREETING",
      lastMessageAt: initialMessage ? now : null,
      messages: initialMessage
        ? { create: { tenantId, sender: "CUSTOMER", content: initialMessage } }
        : undefined,
    },
    include: { messages: true, customer: true },
  });

  await prisma.auditLog.create({
    data: {
      tenantId,
      userId: session.user.id,
      action: "CONVERSATION_CREATED",
      entity: "Conversation",
      entityId: conversation.id,
    },
  });

  return NextResponse.json({ conversation }, { status: 201 });
}
