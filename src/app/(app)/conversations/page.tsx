import { MessagesSquare } from "lucide-react";

export default function ConversationsIndexPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-light text-brand-dark">
        <MessagesSquare size={22} strokeWidth={2} />
      </div>
      <h2 className="text-base font-semibold text-slate-900">Select a conversation</h2>
      <p className="max-w-sm text-sm text-muted">
        Choose a conversation from the list, or start a new one to see the full thread, customer
        details and AI Employee controls here.
      </p>
    </div>
  );
}
