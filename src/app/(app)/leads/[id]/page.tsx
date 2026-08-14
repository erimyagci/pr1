import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { requireOnboardedSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { LeadEditForm } from "@/components/leads/lead-edit-form";

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireOnboardedSession();
  const { id } = await params;

  const [lead, employees] = await Promise.all([
    prisma.lead.findFirst({ where: { id, tenantId: session.user.tenantId } }),
    prisma.user.findMany({
      where: { tenantId: session.user.tenantId },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!lead) notFound();

  return (
    <div>
      <Link
        href="/leads"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-slate-900"
      >
        <ArrowLeft size={16} />
        Back to leads
      </Link>
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-slate-900">{lead.name || "Unnamed lead"}</h1>
        <p className="mt-1 text-sm text-muted">
          {lead.phone || lead.email || "No contact details yet"}
        </p>
      </div>

      <LeadEditForm lead={lead} employees={employees} />
    </div>
  );
}
