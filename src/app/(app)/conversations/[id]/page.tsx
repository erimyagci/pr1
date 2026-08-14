import { notFound } from "next/navigation";

import { requireOnboardedSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ConversationDetail } from "@/components/conversations/conversation-detail";

export default async function ConversationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireOnboardedSession();
  const { id } = await params;

  const [conversation, employees] = await Promise.all([
    prisma.conversation.findFirst({
      where: { id, tenantId: session.user.tenantId },
      include: {
        customer: true,
        lead: true,
        assignedUser: { select: { id: true, name: true } },
        messages: { orderBy: { createdAt: "asc" } },
      },
    }),
    prisma.user.findMany({
      where: { tenantId: session.user.tenantId },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!conversation) notFound();

  return <ConversationDetail conversation={conversation} employees={employees} />;
}
