import { Bot } from "lucide-react";

import { requireOnboardedSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/app/page-header";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const TONE_LABELS: Record<string, string> = {
  PROFESSIONAL: "Professional",
  FRIENDLY: "Friendly",
  PREMIUM: "Premium",
  INFORMATIVE: "Informative",
};

export default async function AiEmployeePage() {
  const session = await requireOnboardedSession();

  const settings = await prisma.agentSettings.findUnique({
    where: { tenantId: session.user.tenantId },
  });

  return (
    <div>
      <PageHeader
        title="AI Employee"
        description="The identity, tone and boundaries your AI Employee operates within."
      />

      {!settings ? (
        <Card>
          <CardBody>
            <p className="text-sm text-muted">No AI Employee configuration found yet.</p>
          </CardBody>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-light text-brand-dark">
                <Bot size={18} strokeWidth={2} />
              </div>
              <CardTitle>Identity</CardTitle>
            </CardHeader>
            <CardBody className="space-y-3 text-sm">
              <Row label="Agent name" value={settings.agentName} />
              <Row label="Tone of voice" value={TONE_LABELS[settings.tone] ?? settings.tone} />
              <Row label="Language" value={settings.language === "tr" ? "Turkish" : settings.language} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Behaviour</CardTitle>
            </CardHeader>
            <CardBody className="space-y-3">
              <ToggleRow label="Ask qualification questions" enabled={settings.askQualificationQuestions} />
              <ToggleRow label="Offer appointments" enabled={settings.offerAppointments} />
              <ToggleRow label="Create leads automatically" enabled={settings.createLeadsAutomatically} />
              <ToggleRow label="Human handoff enabled" enabled={settings.humanHandoffEnabled} />
              <Row label="Max follow-ups" value={String(settings.maxFollowUpCount)} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Permissions</CardTitle>
            </CardHeader>
            <CardBody className="space-y-3">
              <ToggleRow label="Answer questions" enabled={settings.canAnswerQuestions} />
              <ToggleRow label="Create leads" enabled={settings.canCreateLeads} />
              <ToggleRow label="Update leads" enabled={settings.canUpdateLeads} />
              <ToggleRow label="Book appointments" enabled={settings.canBookAppointments} />
              <ToggleRow label="Give discounts" enabled={settings.canGiveDiscounts} deniedByDefault />
              <ToggleRow label="Make financial commitments" enabled={settings.canMakeFinancialCommitments} deniedByDefault />
              <ToggleRow label="Give medical advice" enabled={settings.canGiveMedicalAdvice} deniedByDefault />
              <ToggleRow label="Change pricing" enabled={settings.canChangePricing} deniedByDefault />
              <ToggleRow label="Delete customer records" enabled={settings.canDeleteRecords} deniedByDefault />
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Handoff instructions</CardTitle>
            </CardHeader>
            <CardBody>
              <p className="text-sm text-slate-700">
                {settings.handoffInstructions || "No handoff instructions set yet."}
              </p>
            </CardBody>
          </Card>
        </div>
      )}

      <p className="mt-6 text-sm text-muted">
        The conversational AI engine connects to these settings in a later development phase —
        for now this reflects what was captured during onboarding.
      </p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted">{label}</span>
      <span className="font-medium text-slate-900">{value}</span>
    </div>
  );
}

function ToggleRow({
  label,
  enabled,
  deniedByDefault = false,
}: {
  label: string;
  enabled: boolean;
  deniedByDefault?: boolean;
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted">{label}</span>
      {enabled ? (
        <Badge color={deniedByDefault ? "amber" : "green"}>Allowed</Badge>
      ) : (
        <Badge color="slate">Not allowed</Badge>
      )}
    </div>
  );
}
