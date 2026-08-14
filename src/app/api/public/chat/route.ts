import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { publicChatSchema } from "@/lib/public-chat-schema";
import { isRateLimited } from "@/lib/rate-limit";
import { runAiTurn } from "@/lib/ai/engine";

const FALLBACK_REPLY_TR =
  "Şu anda bir bağlantı sorunu yaşıyoruz. Lütfen birazdan tekrar deneyin — isterseniz sizi bir ekip üyemize yönlendirebilirim.";

function getClientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tenantId = searchParams.get("tenantId");
  const conversationId = searchParams.get("conversationId");

  if (!tenantId || !conversationId) {
    return NextResponse.json({ error: "tenantId and conversationId are required" }, { status: 400 });
  }

  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, tenantId },
    include: {
      // SYSTEM messages can contain internal diagnostics (e.g. provider
      // errors) and must never reach the unauthenticated public client.
      messages: { where: { sender: { not: "SYSTEM" } }, orderBy: { createdAt: "asc" } },
    },
  });

  if (!conversation) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  return NextResponse.json({
    conversationId: conversation.id,
    status: conversation.status,
    messages: conversation.messages.map((m) => ({
      id: m.id,
      sender: m.sender,
      content: m.content,
      createdAt: m.createdAt,
    })),
  });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = publicChatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }
  const { tenantId, conversationId, message } = parsed.data;

  if (isRateLimited(`${getClientIp(request)}:${tenantId}`)) {
    return NextResponse.json({ error: "Too many messages. Please slow down." }, { status: 429 });
  }

  const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
  if (!tenant) {
    return NextResponse.json({ error: "Unknown business" }, { status: 404 });
  }

  const webChatIntegration = await prisma.integration.findFirst({
    where: { tenantId, type: "WEB_CHAT" },
  });
  if (webChatIntegration?.status !== "CONNECTED") {
    return NextResponse.json({ error: "Web chat is not enabled for this business" }, { status: 403 });
  }

  let conversation = conversationId
    ? await prisma.conversation.findFirst({ where: { id: conversationId, tenantId } })
    : null;

  if (!conversation) {
    conversation = await prisma.conversation.create({
      data: { tenantId, channel: "WEB", status: "AI", stage: "GREETING" },
    });
  }

  const customerMessage = await prisma.message.create({
    data: { tenantId, conversationId: conversation.id, sender: "CUSTOMER", content: message },
  });

  await prisma.conversation.update({
    where: { id: conversation.id },
    data: { lastMessageAt: customerMessage.createdAt },
  });

  if (conversation.status !== "AI" || conversation.aiPaused) {
    return NextResponse.json({
      conversationId: conversation.id,
      reply: null,
      status: conversation.status,
      aiPaused: conversation.aiPaused,
    });
  }

  let replyText: string;
  try {
    const result = await runAiTurn(conversation.id);
    replyText = result.replyText;
  } catch (err) {
    console.error("[public/chat] AI turn failed", err);
    await prisma.message.create({
      data: {
        tenantId,
        conversationId: conversation.id,
        sender: "SYSTEM",
        content: `AI response failed: ${err instanceof Error ? err.message : "unknown error"}`,
      },
    });
    replyText = FALLBACK_REPLY_TR;
  }

  const aiMessage = await prisma.message.create({
    data: { tenantId, conversationId: conversation.id, sender: "AI", content: replyText },
  });

  await prisma.conversation.update({
    where: { id: conversation.id },
    data: { lastMessageAt: aiMessage.createdAt },
  });

  const finalConversation = await prisma.conversation.findUnique({ where: { id: conversation.id } });

  return NextResponse.json({
    conversationId: conversation.id,
    reply: replyText,
    status: finalConversation?.status,
    aiPaused: finalConversation?.aiPaused,
  });
}
