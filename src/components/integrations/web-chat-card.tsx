"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";

import { Card, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function WebChatCard({
  tenantId,
  status,
}: {
  tenantId: string;
  status: "CONNECTED" | "DISABLED" | "NOT_CONNECTED";
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const enabled = status === "CONNECTED";
  const widgetUrl = typeof window !== "undefined" ? `${window.location.origin}/widget/${tenantId}` : `/widget/${tenantId}`;

  async function toggle() {
    setSubmitting(true);
    await fetch("/api/integrations/WEB_CHAT", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: enabled ? "DISABLED" : "CONNECTED" }),
    });
    setSubmitting(false);
    router.refresh();
  }

  return (
    <Card>
      <CardBody>
        <div className="flex items-start justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-light text-brand-dark">
            <Globe size={18} strokeWidth={2} />
          </div>
          <Badge color={enabled ? "green" : "amber"}>{enabled ? "Connected" : "Disabled"}</Badge>
        </div>
        <h3 className="mt-4 text-sm font-semibold text-slate-900">Web Chat</h3>
        <p className="mt-1.5 text-sm text-muted">
          A customer-facing chat widget for your website — fully functional in this build.
        </p>

        {enabled && (
          <a
            href={widgetUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 block truncate rounded-lg bg-surface-muted px-3 py-2 text-xs text-brand hover:underline"
          >
            {widgetUrl}
          </a>
        )}

        <Button variant="secondary" size="sm" className="mt-3" onClick={toggle} disabled={submitting}>
          {submitting ? "Saving…" : enabled ? "Disable" : "Enable"}
        </Button>
      </CardBody>
    </Card>
  );
}
