import { MessageCircle, Calendar, Camera, Share2, Mail, Database } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { requireOnboardedSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/app/page-header";
import { Card, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WebChatCard } from "@/components/integrations/web-chat-card";

const ICONS: Record<string, LucideIcon> = {
  WHATSAPP: MessageCircle,
  GOOGLE_CALENDAR: Calendar,
};

const LABELS: Record<string, string> = {
  WHATSAPP: "WhatsApp",
  GOOGLE_CALENDAR: "Google Calendar",
};

const DESCRIPTIONS: Record<string, string> = {
  WHATSAPP: "Handle customer conversations directly on WhatsApp.",
  GOOGLE_CALENDAR: "Sync appointment availability and bookings with Google Calendar.",
};

const STATUS_COLOR: Record<string, "green" | "slate" | "amber"> = {
  CONNECTED: "green",
  NOT_CONNECTED: "slate",
  DISABLED: "amber",
};

const STATUS_LABEL: Record<string, string> = {
  CONNECTED: "Connected",
  NOT_CONNECTED: "Not Connected",
  DISABLED: "Disabled",
};

const FUTURE_INTEGRATIONS = [
  { label: "Instagram", icon: Camera },
  { label: "Facebook Messenger", icon: Share2 },
  { label: "Email", icon: Mail },
  { label: "CRM", icon: Database },
];

export default async function IntegrationsPage() {
  const session = await requireOnboardedSession();

  const integrations = await prisma.integration.findMany({
    where: { tenantId: session.user.tenantId },
    orderBy: { type: "asc" },
  });

  return (
    <div>
      <PageHeader
        title="Integrations"
        description="Connect the channels your AI Employee will work through."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {integrations.map((integration) => {
          if (integration.type === "WEB_CHAT") {
            return (
              <WebChatCard
                key={integration.id}
                tenantId={session.user.tenantId}
                status={integration.status}
              />
            );
          }

          const Icon = ICONS[integration.type];
          return (
            <Card key={integration.id}>
              <CardBody>
                <div className="flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-light text-brand-dark">
                    <Icon size={18} strokeWidth={2} />
                  </div>
                  <Badge color={STATUS_COLOR[integration.status]}>
                    {STATUS_LABEL[integration.status]}
                  </Badge>
                </div>
                <h3 className="mt-4 text-sm font-semibold text-slate-900">
                  {LABELS[integration.type]}
                </h3>
                <p className="mt-1.5 text-sm text-muted">{DESCRIPTIONS[integration.type]}</p>
              </CardBody>
            </Card>
          );
        })}

        {FUTURE_INTEGRATIONS.map((item) => (
          <Card key={item.label} className="opacity-60">
            <CardBody>
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-muted text-muted">
                  <item.icon size={18} strokeWidth={2} />
                </div>
                <Badge color="slate">Coming soon</Badge>
              </div>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">{item.label}</h3>
              <p className="mt-1.5 text-sm text-muted">Planned for a future release.</p>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
}
