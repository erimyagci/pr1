"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Plus } from "lucide-react";
import type { FaqItem } from "@prisma/client";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Label, Input, Textarea } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";

export function FaqList({ faqItems }: { faqItems: FaqItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<FaqItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openCreate() {
    setEditing(null);
    setError(null);
    setOpen(true);
  }

  function openEdit(item: FaqItem) {
    setEditing(item);
    setError(null);
    setOpen(true);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const payload = {
      question: form.get("question"),
      answer: form.get("answer"),
    };

    const res = await fetch(editing ? `/api/faq/${editing.id}` : "/api/faq", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Something went wrong.");
      return;
    }

    setOpen(false);
    router.refresh();
  }

  async function onDelete(item: FaqItem) {
    if (!confirm("Delete this FAQ item?")) return;
    const res = await fetch(`/api/faq/${item.id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
  }

  return (
    <div>
      {faqItems.length === 0 ? (
        <EmptyState
          title="No FAQs yet"
          description="Common customer questions and their approved answers will live here."
          action={
            <Button size="sm" onClick={openCreate}>
              <Plus size={16} />
              Add FAQ
            </Button>
          }
        />
      ) : (
        <div>
          <div className="mb-3 flex justify-end">
            <Button size="sm" onClick={openCreate}>
              <Plus size={16} />
              Add FAQ
            </Button>
          </div>
          <ul className="divide-y divide-border">
            {faqItems.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">{item.question}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted">{item.answer}</p>
                </div>
                <div className="flex flex-none gap-1">
                  <button
                    onClick={() => openEdit(item)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-surface-muted hover:text-slate-900"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => onDelete(item)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} title={editing ? "Edit FAQ" : "Add FAQ"}>
        <form onSubmit={onSubmit} className="space-y-4">
          {error && <Alert>{error}</Alert>}
          <div>
            <Label htmlFor="question">Question</Label>
            <Input id="question" name="question" defaultValue={editing?.question ?? ""} required />
          </div>
          <div>
            <Label htmlFor="answer">Answer</Label>
            <Textarea id="answer" name="answer" rows={4} defaultValue={editing?.answer ?? ""} required />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : editing ? "Save changes" : "Add FAQ"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
