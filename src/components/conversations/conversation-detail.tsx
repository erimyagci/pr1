"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import type { Conversation, Customer, Lead, Message } from "@prisma/client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import {
  CHANNEL_LABELS,
  CONVERSATION_STATUS_COLORS,
  CONVERSATION_STATUS_LABELS,
  STAGE_LABELS,
} from "@/lib/conversation-ui";
import { SCORE_CATEGORY_COLORS } from "@/lib/lead-ui";
import { scoreCategory } from "@/lib/lead-scoring";

type ConversationWithRelations = Conversation & {
  customer: Customer | null;
  lead: Lead | null;
  assignedUser: { id: string; name: string } | null;
  messages: Message[];
};

const SENDER_STYLES: Record<string, string> = {
  CUSTOMER: "bg-surface-muted text-slate-800 mr-auto rounded-tl-sm",
  AI: "bg-brand text-white ml-auto rounded-tr-sm",
  HUMAN: "bg-slate-800 text-white ml-auto rounded-tr-sm",
  SYSTEM: "bg-transparent text-muted text-xs mx-auto text-center",
};

export function ConversationDetail({
  conversation,
  employees,
}: {
  conversation: ConversationWithRelations;
  employees: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;

    setSending(true);
    setError(null);

    const res = await fetch(`/api/conversations/${conversation.id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: draft, sender: "HUMAN" }),
    });

    setSending(false);

    if (!res.ok) {
      setError("Could not send message.");
      return;
    }

    setDraft("");
    router.refresh();
  }

  async function patchConversation(payload: Record<string, unknown>) {
    setUpdating(true);
    setError(null);

    const res = await fetch(`/api/conversations/${conversation.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setUpdating(false);

    if (!res.ok) {
      setError("Could not update conversation.");
      return;
    }

    router.refresh();
  }

  const title =
    conversation.customer?.name ||
    conversation.customer?.phone ||
    conversation.customer?.email ||
    "Unknown customer";

  return (
    <div className="flex flex-1 overflow-hidden">
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
            <div className="mt-1 flex items-center gap-2">
              <Badge color="slate">{CHANNEL_LABELS[conversation.channel]}</Badge>
              <Badge color={CONVERSATION_STATUS_COLORS[conversation.status]}>
                {CONVERSATION_STATUS_LABELS[conversation.status]}
              </Badge>
              <Badge color="slate">{STAGE_LABELS[conversation.stage]}</Badge>
              {conversation.aiPaused && <Badge color="amber">AI Paused</Badge>}
            </div>
          </div>
        </div>

        {error && (
          <div className="px-5 pt-3">
            <Alert>{error}</Alert>
          </div>
        )}

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {conversation.messages.length === 0 ? (
            <p className="text-center text-sm text-muted">No messages yet.</p>
          ) : (
            conversation.messages.map((message) => (
              <div key={message.id} className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${SENDER_STYLES[message.sender]}`}>
                {message.content}
              </div>
            ))
          )}
        </div>

        <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-border p-3">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Reply as a human employee…"
            className="flex-1 rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
          />
          <Button type="submit" disabled={sending || !draft.trim()}>
            <Send size={16} />
          </Button>
        </form>
      </div>

      <div className="w-72 flex-none space-y-5 overflow-y-auto border-l border-border p-4">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Customer</h3>
          <div className="mt-2 space-y-1 text-sm">
            <p className="font-medium text-slate-900">{title}</p>
            {conversation.customer?.phone && <p className="text-muted">{conversation.customer.phone}</p>}
            {conversation.customer?.email && <p className="text-muted">{conversation.customer.email}</p>}
          </div>
        </div>

        {conversation.lead ? (
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Lead</h3>
            <div className="mt-2 space-y-1.5 text-sm">
              <p className="text-slate-900">{conversation.lead.interestedService || "No service noted"}</p>
              <Badge color={SCORE_CATEGORY_COLORS[scoreCategory(conversation.lead.score)]}>
                {conversation.lead.score} · {scoreCategory(conversation.lead.score)}
              </Badge>
              <Link
                href={`/leads/${conversation.lead.id}`}
                className="block text-sm font-medium text-brand hover:text-brand-dark"
              >
                View lead →
              </Link>
            </div>
          </div>
        ) : (
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Lead</h3>
            <p className="mt-2 text-sm text-muted">No lead linked to this conversation yet.</p>
          </div>
        )}

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Actions</h3>
          <div className="mt-2 space-y-2">
            {conversation.aiPaused ? (
              <Button
                variant="secondary"
                size="sm"
                className="w-full"
                disabled={updating}
                onClick={() => patchConversation({ aiPaused: false })}
              >
                Resume AI
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                className="w-full"
                disabled={updating}
                onClick={() => patchConversation({ aiPaused: true })}
              >
                Pause AI
              </Button>
            )}

            <Select
              defaultValue={conversation.assignedUserId ?? ""}
              disabled={updating}
              onChange={(e) =>
                patchConversation({ assignedUserId: e.target.value, status: "HUMAN" })
              }
            >
              <option value="">Assign to human…</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </Select>

            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              disabled={updating || conversation.status === "RESOLVED"}
              onClick={() => patchConversation({ status: "RESOLVED" })}
            >
              Mark resolved
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
