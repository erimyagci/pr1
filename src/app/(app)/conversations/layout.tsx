import { requireOnboardedSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ConversationList } from "@/components/conversations/conversation-list";
import { NewConversationDialog } from "@/components/conversations/new-conversation-dialog";

export default async function ConversationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireOnboardedSession();

  const conversations = await prisma.conversation.findMany({
    where: { tenantId: session.user.tenantId },
    include: {
      customer: true,
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: [{ lastMessageAt: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-slate-900">Conversations</h1>
        <p className="mt-1 text-sm text-muted">
          A shared inbox for every conversation your AI Employee handles.
        </p>
      </div>

      <div className="flex h-[calc(100vh-11.5rem)] overflow-hidden rounded-xl border border-border bg-white shadow-sm">
        <div className="flex w-80 flex-none flex-col border-r border-border">
          <div className="border-b border-border p-3">
            <NewConversationDialog />
          </div>
          {conversations.length === 0 ? (
            <p className="p-4 text-sm text-muted">No conversations yet.</p>
          ) : (
            <ConversationList conversations={conversations} />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      </div>
    </div>
  );
}
