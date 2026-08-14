"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label, Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import { CONVERSATION_CHANNELS } from "@/lib/conversation-schema";
import { CHANNEL_LABELS } from "@/lib/conversation-ui";

export function NewConversationDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const payload = {
      channel: form.get("channel"),
      customerName: form.get("customerName"),
      customerPhone: form.get("customerPhone"),
      customerEmail: form.get("customerEmail"),
      initialMessage: form.get("initialMessage"),
    };

    const res = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Something went wrong.");
      return;
    }

    const { conversation } = await res.json();
    setOpen(false);
    router.push(`/conversations/${conversation.id}`);
    router.refresh();
  }

  return (
    <>
      <Button onClick={() => setOpen(true)} className="w-full">
        <Plus size={16} />
        New Conversation
      </Button>

      <Dialog open={open} onClose={() => setOpen(false)} title="New conversation">
        <form onSubmit={onSubmit} className="space-y-4">
          {error && <Alert>{error}</Alert>}

          <div>
            <Label htmlFor="channel">Channel</Label>
            <Select id="channel" name="channel" defaultValue="WEB">
              {CONVERSATION_CHANNELS.map((c) => (
                <option key={c} value={c}>
                  {CHANNEL_LABELS[c]}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="customerName">Customer name</Label>
              <Input id="customerName" name="customerName" />
            </div>
            <div>
              <Label htmlFor="customerPhone">Phone</Label>
              <Input id="customerPhone" name="customerPhone" />
            </div>
          </div>

          <div>
            <Label htmlFor="customerEmail">Email</Label>
            <Input id="customerEmail" name="customerEmail" type="email" />
          </div>

          <div>
            <Label htmlFor="initialMessage">First message (optional)</Label>
            <Textarea id="initialMessage" name="initialMessage" rows={3} placeholder="Merhaba, implant hakkında bilgi almak istiyorum." />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Creating…" : "Create conversation"}
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
