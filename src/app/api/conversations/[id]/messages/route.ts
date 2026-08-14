import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { newMessageSchema } from "@/lib/conversation-schema";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const tenantId = session.user.tenantId;

  const conversation = await prisma.conversation.findFirst({ where: { id, tenantId } });
  if (!conversation) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = newMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const message = await prisma.message.create({
    data: {
      tenantId,
      conversationId: id,
      sender: parsed.data.sender,
      content: parsed.data.content,
    },
  });

  await prisma.conversation.update({
    where: { id },
    data: { lastMessageAt: message.createdAt },
  });

  return NextResponse.json({ message }, { status: 201 });
}
