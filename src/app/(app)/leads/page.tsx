import Link from "next/link";
import { Users } from "lucide-react";

import { requireOnboardedSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { NewLeadDialog } from "@/components/leads/new-lead-dialog";
import { LEAD_SOURCES, LEAD_STATUSES } from "@/lib/lead-schema";
import { STATUS_LABELS, STATUS_COLORS, SOURCE_LABELS, SCORE_CATEGORY_COLORS } from "@/lib/lead-ui";
import { scoreCategory } from "@/lib/lead-scoring";

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; source?: string; q?: string }>;
}) {
  const session = await requireOnboardedSession();
  const { status, source, q } = await searchParams;

  const leads = await prisma.lead.findMany({
    where: {
      tenantId: session.user.tenantId,
      ...(status ? { status: status as (typeof LEAD_STATUSES)[number] } : {}),
      ...(source ? { source: source as (typeof LEAD_SOURCES)[number] } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" as const } },
              { phone: { contains: q, mode: "insensitive" as const } },
              { email: { contains: q, mode: "insensitive" as const } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <PageHeader
        title="Leads"
        description="Every lead your AI Employee captures, scored and ready to work."
        action={<NewLeadDialog />}
      />

      <form className="mb-4 flex flex-wrap items-center gap-3" method="get">
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Search name, phone or email…"
          className="w-64 rounded-lg border border-border bg-white px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
        />
        <select
          name="status"
          defaultValue={status ?? ""}
          className="rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
        >
          <option value="">All statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <select
          name="source"
          defaultValue={source ?? ""}
          className="rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
        >
          <option value="">All sources</option>
          {LEAD_SOURCES.map((s) => (
            <option key={s} value={s}>
              {SOURCE_LABELS[s]}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-lg border border-border bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-surface-muted"
        >
          Filter
        </button>
        {(status || source || q) && (
          <Link href="/leads" className="text-sm font-medium text-brand hover:text-brand-dark">
            Clear
          </Link>
        )}
      </form>

      {leads.length === 0 ? (
        <EmptyState
          icon={<Users size={22} strokeWidth={2} />}
          title="No leads yet"
          description="Leads created from conversations will appear here with contact details, lead score and status. Use “New Lead” to add one manually."
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs font-medium uppercase tracking-wide text-muted">
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Contact</th>
                <th className="px-5 py-3">Service</th>
                <th className="px-5 py-3">Source</th>
                <th className="px-5 py-3">Score</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Last interaction</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id} className="border-b border-border last:border-0 hover:bg-surface-muted">
                  <td className="px-5 py-3">
                    <Link href={`/leads/${lead.id}`} className="font-medium text-slate-900 hover:text-brand">
                      {lead.name || "Unnamed lead"}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-muted">{lead.phone || lead.email || "—"}</td>
                  <td className="px-5 py-3 text-muted">{lead.interestedService || "—"}</td>
                  <td className="px-5 py-3 text-muted">{SOURCE_LABELS[lead.source]}</td>
                  <td className="px-5 py-3">
                    <Badge color={SCORE_CATEGORY_COLORS[scoreCategory(lead.score)]}>
                      {lead.score} · {scoreCategory(lead.score)}
                    </Badge>
                  </td>
                  <td className="px-5 py-3">
                    <Badge color={STATUS_COLORS[lead.status]}>{STATUS_LABELS[lead.status]}</Badge>
                  </td>
                  <td className="px-5 py-3 text-muted">
                    {lead.lastInteractionAt
                      ? new Date(lead.lastInteractionAt).toLocaleDateString()
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
