"use client";

import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";

interface ChatMessage {
  id: string;
  sender: "CUSTOMER" | "AI" | "HUMAN" | "SYSTEM";
  content: string;
}

function storageKey(tenantId: string) {
  return `ai-digital-employee:widget:${tenantId}:conversationId`;
}

export function WebChatWidget({
  tenantId,
  companyName,
  agentName,
  greeting,
}: {
  tenantId: string;
  companyName: string;
  agentName: string;
  greeting: string | null;
}) {
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<"AI" | "HUMAN" | "RESOLVED">("AI");
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(storageKey(tenantId));
    if (!stored) return;

    fetch(`/api/public/chat?tenantId=${tenantId}&conversationId=${stored}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        setConversationId(data.conversationId);
        setStatus(data.status);
        setMessages(data.messages);
      })
      .catch(() => undefined);
  }, [tenantId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;

    setSending(true);
    setError(null);
    setDraft("");
    setMessages((prev) => [...prev, { id: `local-${Date.now()}`, sender: "CUSTOMER", content: text }]);

    const res = await fetch("/api/public/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenantId, conversationId: conversationId ?? undefined, message: text }),
    });

    setSending(false);

    if (!res.ok) {
      setError("Message could not be sent. Please try again.");
      return;
    }

    const data = await res.json();
    if (!conversationId) {
      setConversationId(data.conversationId);
      window.localStorage.setItem(storageKey(tenantId), data.conversationId);
    }
    setStatus(data.status ?? "AI");
    if (data.reply) {
      setMessages((prev) => [...prev, { id: `ai-${Date.now()}`, sender: "AI", content: data.reply }]);
    }
  }

  return (
    <div className="flex h-full w-full flex-col bg-white">
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">
          {agentName.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">{agentName}</p>
          <p className="text-xs text-muted">{companyName}</p>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.length === 0 && greeting && (
          <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-surface-muted px-4 py-2.5 text-sm text-slate-800">
            {greeting}
          </div>
        )}
        {messages
          .filter((m) => m.sender !== "SYSTEM")
          .map((m) => (
            <div
              key={m.id}
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm ${
                m.sender === "CUSTOMER"
                  ? "ml-auto rounded-tr-sm bg-brand text-white"
                  : "rounded-tl-sm bg-surface-muted text-slate-800"
              }`}
            >
              {m.content}
            </div>
          ))}
        {status !== "AI" && (
          <div className="mx-auto max-w-[90%] rounded-full bg-amber-50 px-3 py-1 text-center text-xs text-amber-700">
            {status === "HUMAN"
              ? "A team member will respond here shortly."
              : "This conversation has been marked resolved."}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {error && <p className="px-4 pb-2 text-xs text-red-600">{error}</p>}

      <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-border p-3">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type a message…"
          disabled={sending}
          className="flex-1 rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
        />
        <button
          type="submit"
          disabled={sending || !draft.trim()}
          className="flex h-10 w-10 flex-none items-center justify-center rounded-lg bg-brand text-white disabled:opacity-50"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
