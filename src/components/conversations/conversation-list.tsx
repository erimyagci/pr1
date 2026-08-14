"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Conversation, Customer, Message } from "@prisma/client";

import { Badge } from "@/components/ui/badge";
import { CHANNEL_LABELS, CONVERSATION_STATUS_COLORS, CONVERSATION_STATUS_LABELS } from "@/lib/conversation-ui";

type ConversationRow = Conversation & {
  customer: Customer | null;
  messages: Message[];
};

export function ConversationList({ conversations }: { conversations: ConversationRow[] }) {
  const pathname = usePathname();

  return (
    <ul className="divide-y divide-border overflow-y-auto">
      {conversations.map((conversation) => {
        const active = pathname === `/conversations/${conversation.id}`;
        const preview = conversation.messages[0];
        const title =
          conversation.customer?.name ||
          conversation.customer?.phone ||
          conversation.customer?.email ||
          "Unknown customer";

        return (
          <li key={conversation.id}>
            <Link
              href={`/conversations/${conversation.id}`}
              className={`block px-4 py-3 transition-colors ${
                active ? "bg-brand-light" : "hover:bg-surface-muted"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`truncate text-sm font-medium ${active ? "text-brand-dark" : "text-slate-900"}`}>
                  {title}
                </span>
                {conversation.lastMessageAt && (
                  <span className="flex-none text-xs text-muted">
                    {new Date(conversation.lastMessageAt).toLocaleDateString()}
                  </span>
                )}
              </div>
              <p className="mt-1 truncate text-xs text-muted">
                {preview ? preview.content : "No messages yet"}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <Badge color="slate">{CHANNEL_LABELS[conversation.channel]}</Badge>
                <Badge color={CONVERSATION_STATUS_COLORS[conversation.status]}>
                  {CONVERSATION_STATUS_LABELS[conversation.status]}
                </Badge>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
