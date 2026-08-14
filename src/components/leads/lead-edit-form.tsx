"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Lead } from "@prisma/client";

import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Label, Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { LEAD_SOURCES, LEAD_STATUSES } from "@/lib/lead-schema";
import { STATUS_LABELS, SOURCE_LABELS, SCORE_CATEGORY_COLORS } from "@/lib/lead-ui";
import { scoreCategory } from "@/lib/lead-scoring";

export function LeadEditForm({
  lead,
  employees,
}: {
  lead: Lead;
  employees: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSaved(false);

    const form = new FormData(e.currentTarget);
    const payload = {
      name: form.get("name"),
      phone: form.get("phone"),
      email: form.get("email"),
      source: form.get("source"),
      interestedService: form.get("interestedService"),
      customerIntent: form.get("customerIntent"),
      askedAboutPricing: form.get("askedAboutPricing") === "on",
      matchesTargetProfile: form.get("matchesTargetProfile") === "on",
      appointmentStatus: form.get("appointmentStatus"),
      status: form.get("status"),
      notes: form.get("notes"),
      assignedEmployeeId: form.get("assignedEmployeeId"),
    };

    const res = await fetch(`/api/leads/${lead.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Something went wrong.");
      return;
    }

    setSaved(true);
    router.refresh();
  }

  async function onDelete() {
    if (!confirm("Delete this lead? This cannot be undone.")) return;
    setDeleting(true);
    const res = await fetch(`/api/leads/${lead.id}`, { method: "DELETE" });
    if (!res.ok) {
      setDeleting(false);
      setError("Could not delete this lead.");
      return;
    }
    router.push("/leads");
    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={onSubmit} className="space-y-6 lg:col-span-2">
        {error && <Alert>{error}</Alert>}
        {saved && <Alert variant="success">Saved.</Alert>}

        <Card>
          <CardHeader>
            <CardTitle>Contact details</CardTitle>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input id="name" name="name" defaultValue={lead.name ?? ""} />
              </div>
              <div>
                <Label htmlFor="source">Source</Label>
                <Select id="source" name="source" defaultValue={lead.source}>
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
                <Input id="phone" name="phone" defaultValue={lead.phone ?? ""} />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" defaultValue={lead.email ?? ""} />
              </div>
            </div>
            <div>
              <Label htmlFor="interestedService">Interested service</Label>
              <Input
                id="interestedService"
                name="interestedService"
                defaultValue={lead.interestedService ?? ""}
              />
            </div>
            <div>
              <Label htmlFor="customerIntent">Customer intent</Label>
              <Textarea id="customerIntent" name="customerIntent" rows={2} defaultValue={lead.customerIntent ?? ""} />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pipeline</CardTitle>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="status">Status</Label>
                <Select id="status" name="status" defaultValue={lead.status}>
                  {LEAD_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="assignedEmployeeId">Assigned to</Label>
                <Select id="assignedEmployeeId" name="assignedEmployeeId" defaultValue={lead.assignedEmployeeId ?? ""}>
                  <option value="">Unassigned</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="appointmentStatus">Appointment status</Label>
              <Input
                id="appointmentStatus"
                name="appointmentStatus"
                placeholder="e.g. Requested for next week"
                defaultValue={lead.appointmentStatus ?? ""}
              />
            </div>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  name="askedAboutPricing"
                  defaultChecked={lead.askedAboutPricing}
                  className="h-4 w-4 rounded border-border text-brand focus:ring-brand/30"
                />
                Asked about pricing
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  name="matchesTargetProfile"
                  defaultChecked={lead.matchesTargetProfile}
                  className="h-4 w-4 rounded border-border text-brand focus:ring-brand/30"
                />
                Matches target profile
              </label>
            </div>
            <div>
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" rows={4} defaultValue={lead.notes ?? ""} />
            </div>
          </CardBody>
        </Card>

        <div className="flex justify-between">
          <Button type="button" variant="danger" onClick={onDelete} disabled={deleting}>
            {deleting ? "Deleting…" : "Delete lead"}
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Lead score</CardTitle>
          </CardHeader>
          <CardBody>
            <div className="flex items-center gap-3">
              <span className="text-3xl font-semibold text-slate-900">{lead.score}</span>
              <Badge color={SCORE_CATEGORY_COLORS[scoreCategory(lead.score)]}>
                {scoreCategory(lead.score)}
              </Badge>
            </div>
            <p className="mt-2 text-xs text-muted">
              Recalculated automatically from the signals captured on this lead.
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Timeline</CardTitle>
          </CardHeader>
          <CardBody className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Created</span>
              <span className="text-slate-900">{new Date(lead.createdAt).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Last interaction</span>
              <span className="text-slate-900">
                {lead.lastInteractionAt ? new Date(lead.lastInteractionAt).toLocaleString() : "—"}
              </span>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
