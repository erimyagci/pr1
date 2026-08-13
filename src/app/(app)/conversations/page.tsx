import { MessagesSquare } from "lucide-react";

import { requireOnboardedSession } from "@/lib/session";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/ui/empty-state";

export default async function ConversationsPage() {
  await requireOnboardedSession();

  return (
    <div>
      <PageHeader
        title="Conversations"
        description="A shared inbox for every conversation your AI Employee handles."
      />
      <EmptyState
        icon={<MessagesSquare size={22} strokeWidth={2} />}
        title="No conversations yet"
        description="Once a customer messages you through Web Chat or WhatsApp, the conversation will show up here with full history and lead details."
      />
    </div>
  );
}
