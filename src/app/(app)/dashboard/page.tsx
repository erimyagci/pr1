import {
  MessagesSquare,
  UserPlus,
  BadgeCheck,
  Flame,
  CalendarClock,
  Headset,
  TrendingUp,
  Wallet,
} from "lucide-react";

import { requireOnboardedSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/app/page-header";
import { KpiCard } from "@/components/app/kpi-card";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

export default async function DashboardPage() {
  const session = await requireOnboardedSession();
  const tenantId = session.user.tenantId;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [
    conversationsToday,
    newLeads,
    qualifiedLeads,
    hotLeads,
    appointmentsCount,
    humanHandoffs,
    totalLeads,
    wonLeads,
  ] = await Promise.all([
    prisma.conversation.count({
      where: { tenantId, createdAt: { gte: startOfToday } },
    }),
    prisma.lead.count({ where: { tenantId, status: "NEW" } }),
    prisma.lead.count({ where: { tenantId, status: "QUALIFIED" } }),
    prisma.lead.count({ where: { tenantId, status: "HOT" } }),
    prisma.appointment.count({ where: { tenantId } }),
    prisma.conversation.count({ where: { tenantId, status: "HUMAN" } }),
    prisma.lead.count({ where: { tenantId } }),
    prisma.lead.count({ where: { tenantId, status: "WON" } }),
  ]);

  const conversionRate = totalLeads > 0 ? Math.round((wonLeads / totalLeads) * 100) : 0;

  const kpis = [
    { label: "Conversations Today", value: String(conversationsToday), icon: MessagesSquare },
    { label: "New Leads", value: String(newLeads), icon: UserPlus },
    { label: "Qualified Leads", value: String(qualifiedLeads), icon: BadgeCheck },
    { label: "Hot Leads", value: String(hotLeads), icon: Flame },
    { label: "Appointments", value: String(appointmentsCount), icon: CalendarClock },
    { label: "Human Handoffs", value: String(humanHandoffs), icon: Headset },
    { label: "Conversion Rate", value: `${conversionRate}%`, icon: TrendingUp },
    { label: "Estimated Revenue", value: "—", icon: Wallet },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="A live overview of your AI Employee's performance."
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.label} {...kpi} />
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Conversations over time</CardTitle>
          </CardHeader>
          <CardBody>
            <EmptyState
              title="No conversations yet"
              description="Once customers start chatting with your AI Employee, activity will appear here."
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Leads over time</CardTitle>
          </CardHeader>
          <CardBody>
            <EmptyState
              title="No leads yet"
              description="New leads captured by your AI Employee will be charted here."
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lead → Appointment conversion</CardTitle>
          </CardHeader>
          <CardBody>
            <EmptyState
              title="Nothing to show yet"
              description="Conversion from lead to booked appointment will appear once you have leads."
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lead sources</CardTitle>
          </CardHeader>
          <CardBody>
            <EmptyState
              title="No sources yet"
              description="See which channels bring in the most leads once conversations start."
            />
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>AI Employee Activity</CardTitle>
        </CardHeader>
        <CardBody>
          <EmptyState
            title="Your AI Employee hasn't handled any conversations yet"
            description="Once it's live, you'll see a running summary here — e.g. “34 conversations handled, 12 new leads created, 7 appointments booked, 3 transferred to staff.”"
          />
        </CardBody>
      </Card>
    </div>
  );
}
