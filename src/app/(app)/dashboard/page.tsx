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
import { TimeSeriesBarChart } from "@/components/charts/time-series-bar-chart";
import { CategoricalBarChart } from "@/components/charts/categorical-bar-chart";
import { bucketByDay } from "@/lib/dashboard-data";
import { STATUS_LABELS, SOURCE_LABELS } from "@/lib/lead-ui";
import { LEAD_STATUSES, LEAD_SOURCES } from "@/lib/lead-schema";

const TIME_SERIES_DAYS = 14;

export default async function DashboardPage() {
  const session = await requireOnboardedSession();
  const tenantId = session.user.tenantId;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const windowStart = new Date(startOfToday.getTime() - (TIME_SERIES_DAYS - 1) * 24 * 60 * 60 * 1000);

  const [
    conversationsToday,
    newLeads,
    qualifiedLeads,
    hotLeads,
    appointmentsCount,
    humanHandoffs,
    totalLeads,
    wonLeads,
    bookedOrWonLeads,
    recentConversations,
    recentLeads,
    leadsByStatus,
    leadsBySource,
    totalConversations,
  ] = await Promise.all([
    prisma.conversation.count({ where: { tenantId, createdAt: { gte: startOfToday } } }),
    prisma.lead.count({ where: { tenantId, status: "NEW" } }),
    prisma.lead.count({ where: { tenantId, status: "QUALIFIED" } }),
    prisma.lead.count({ where: { tenantId, status: "HOT" } }),
    prisma.appointment.count({ where: { tenantId } }),
    prisma.conversation.count({ where: { tenantId, status: "HUMAN" } }),
    prisma.lead.count({ where: { tenantId } }),
    prisma.lead.count({ where: { tenantId, status: "WON" } }),
    prisma.lead.count({ where: { tenantId, status: { in: ["APPOINTMENT_BOOKED", "WON"] } } }),
    prisma.conversation.findMany({
      where: { tenantId, createdAt: { gte: windowStart } },
      select: { createdAt: true },
    }),
    prisma.lead.findMany({
      where: { tenantId, createdAt: { gte: windowStart } },
      select: { createdAt: true },
    }),
    prisma.lead.groupBy({ by: ["status"], where: { tenantId }, _count: true }),
    prisma.lead.groupBy({ by: ["source"], where: { tenantId }, _count: true }),
    prisma.conversation.count({ where: { tenantId } }),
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

  const conversationSeries = bucketByDay(
    recentConversations.map((c) => c.createdAt),
    TIME_SERIES_DAYS,
  );
  const leadSeries = bucketByDay(
    recentLeads.map((l) => l.createdAt),
    TIME_SERIES_DAYS,
  );

  const statusCounts = new Map(leadsByStatus.map((row) => [row.status, row._count]));
  const statusData = LEAD_STATUSES.map((status) => ({
    label: STATUS_LABELS[status],
    value: statusCounts.get(status) ?? 0,
  }));

  const sourceCounts = new Map(leadsBySource.map((row) => [row.source, row._count]));
  const sourceData = LEAD_SOURCES.map((source) => ({
    label: SOURCE_LABELS[source],
    value: sourceCounts.get(source) ?? 0,
  })).filter((d) => d.value > 0);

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
            {recentConversations.length === 0 ? (
              <EmptyState
                title="No conversations yet"
                description="Once customers start chatting with your AI Employee, activity will appear here."
              />
            ) : (
              <TimeSeriesBarChart data={conversationSeries} />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Leads over time</CardTitle>
          </CardHeader>
          <CardBody>
            {recentLeads.length === 0 ? (
              <EmptyState
                title="No leads yet"
                description="New leads captured by your AI Employee will be charted here."
              />
            ) : (
              <TimeSeriesBarChart data={leadSeries} />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lead → Appointment conversion</CardTitle>
          </CardHeader>
          <CardBody>
            {totalLeads === 0 ? (
              <EmptyState
                title="Nothing to show yet"
                description="Conversion from lead to booked appointment will appear once you have leads."
              />
            ) : (
              <CategoricalBarChart
                data={[
                  { label: "Total leads", value: totalLeads },
                  { label: "Booked or won", value: bookedOrWonLeads },
                ]}
              />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lead sources</CardTitle>
          </CardHeader>
          <CardBody>
            {sourceData.length === 0 ? (
              <EmptyState
                title="No sources yet"
                description="See which channels bring in the most leads once conversations start."
              />
            ) : (
              <CategoricalBarChart data={sourceData} />
            )}
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Lead status distribution</CardTitle>
        </CardHeader>
        <CardBody>
          {totalLeads === 0 ? (
            <EmptyState
              title="No leads yet"
              description="Once leads start coming in, their pipeline stages will be broken down here."
            />
          ) : (
            <CategoricalBarChart data={statusData} />
          )}
        </CardBody>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>AI Employee Activity</CardTitle>
        </CardHeader>
        <CardBody>
          {totalConversations === 0 && totalLeads === 0 ? (
            <EmptyState
              title="Your AI Employee hasn't handled any conversations yet"
              description="Once it's live, you'll see a running summary here — e.g. “34 conversations handled, 12 new leads created, 7 appointments booked, 3 conversations transferred to staff.”"
            />
          ) : (
            <p className="text-sm text-slate-700">
              <span className="font-semibold text-slate-900">{totalConversations}</span> conversations
              handled, <span className="font-semibold text-slate-900">{totalLeads}</span> leads
              created, <span className="font-semibold text-slate-900">{appointmentsCount}</span>{" "}
              appointments booked, <span className="font-semibold text-slate-900">{humanHandoffs}</span>{" "}
              conversations transferred to staff.
            </p>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
