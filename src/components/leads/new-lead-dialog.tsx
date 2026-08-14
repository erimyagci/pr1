"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label, Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import { LEAD_SOURCES } from "@/lib/lead-schema";
import { SOURCE_LABELS } from "@/lib/lead-ui";

export function NewLeadDialog() {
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
      name: form.get("name"),
      phone: form.get("phone"),
      email: form.get("email"),
      source: form.get("source"),
      interestedService: form.get("interestedService"),
      customerIntent: form.get("customerIntent"),
      notes: form.get("notes"),
    };

    const res = await fetch("/api/leads", {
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

    const { lead } = await res.json();
    setOpen(false);
    router.push(`/leads/${lead.id}`);
    router.refresh();
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus size={16} />
        New Lead
      </Button>

      <Dialog open={open} onClose={() => setOpen(false)} title="New lead">
        <form onSubmit={onSubmit} className="space-y-4">
          {error && <Alert>{error}</Alert>}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" placeholder="Full name" />
            </div>
            <div>
              <Label htmlFor="source">Source</Label>
              <Select id="source" name="source" defaultValue="MANUAL">
                {LEAD_SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {SOURCE_LABELS[s]}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" name="phone" placeholder="+90 555 000 00 00" />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="customer@example.com" />
            </div>
          </div>

          <div>
            <Label htmlFor="interestedService">Interested service</Label>
            <Input id="interestedService" name="interestedService" placeholder="Dental Implant" />
          </div>

          <div>
            <Label htmlFor="customerIntent">Customer intent</Label>
            <Textarea
              id="customerIntent"
              name="customerIntent"
              rows={2}
              placeholder="e.g. Wants to book a consultation this month"
            />
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" rows={2} />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Creating…" : "Create lead"}
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
