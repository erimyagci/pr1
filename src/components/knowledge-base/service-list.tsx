"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Plus } from "lucide-react";
import type { Service } from "@prisma/client";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Label, Input, Textarea } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";

export type SerializableService = Omit<Service, "startingPrice"> & {
  startingPrice: number | null;
};

export function ServiceList({ services }: { services: SerializableService[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SerializableService | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openCreate() {
    setEditing(null);
    setError(null);
    setOpen(true);
  }

  function openEdit(service: SerializableService) {
    setEditing(service);
    setError(null);
    setOpen(true);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const payload = {
      name: form.get("name"),
      description: form.get("description"),
      startingPrice: form.get("startingPrice"),
      duration: form.get("duration"),
      notes: form.get("notes"),
    };

    const res = await fetch(editing ? `/api/services/${editing.id}` : "/api/services", {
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

  async function onDelete(service: SerializableService) {
    if (!confirm(`Delete "${service.name}"?`)) return;
    const res = await fetch(`/api/services/${service.id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
  }

  return (
    <div>
      {services.length === 0 ? (
        <EmptyState
          title="No services yet"
          description="Add the services you offer, with pricing and duration, so your AI Employee can answer accurately."
          action={
            <Button size="sm" onClick={openCreate}>
              <Plus size={16} />
              Add service
            </Button>
          }
        />
      ) : (
        <div>
          <div className="mb-3 flex justify-end">
            <Button size="sm" onClick={openCreate}>
              <Plus size={16} />
              Add service
            </Button>
          </div>
          <ul className="divide-y divide-border">
            {services.map((service) => (
              <li key={service.id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">{service.name}</p>
                  {service.description && (
                    <p className="mt-0.5 truncate text-xs text-muted">{service.description}</p>
                  )}
                  <p className="mt-1 text-xs text-muted">
                    {service.startingPrice != null && `From ${service.startingPrice}`}
                    {service.startingPrice != null && service.duration && " · "}
                    {service.duration}
                  </p>
                </div>
                <div className="flex flex-none gap-1">
                  <button
                    onClick={() => openEdit(service)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-surface-muted hover:text-slate-900"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => onDelete(service)}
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

      <Dialog open={open} onClose={() => setOpen(false)} title={editing ? "Edit service" : "Add service"}>
        <form onSubmit={onSubmit} className="space-y-4">
          {error && <Alert>{error}</Alert>}
          <div>
            <Label htmlFor="name">Service name</Label>
            <Input id="name" name="name" defaultValue={editing?.name ?? ""} placeholder="Dental Implant" required />
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" rows={2} defaultValue={editing?.description ?? ""} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="startingPrice">Starting price</Label>
              <Input
                id="startingPrice"
                name="startingPrice"
                type="number"
                min="0"
                step="0.01"
                defaultValue={editing?.startingPrice != null ? String(editing.startingPrice) : ""}
              />
            </div>
            <div>
              <Label htmlFor="duration">Duration</Label>
              <Input id="duration" name="duration" placeholder="45 minutes" defaultValue={editing?.duration ?? ""} />
            </div>
          </div>
          <div>
            <Label htmlFor="notes">Internal notes</Label>
            <Textarea id="notes" name="notes" rows={2} defaultValue={editing?.notes ?? ""} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : editing ? "Save changes" : "Add service"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
