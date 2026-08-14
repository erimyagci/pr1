import Link from "next/link";
import { Stethoscope, HelpCircle, Building2, FileText } from "lucide-react";

import { requireOnboardedSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/app/page-header";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ServiceList } from "@/components/knowledge-base/service-list";
import { FaqList } from "@/components/knowledge-base/faq-list";

export default async function KnowledgeBasePage() {
  const session = await requireOnboardedSession();

  const [services, faqItems, tenant] = await Promise.all([
    prisma.service.findMany({
      where: { tenantId: session.user.tenantId },
      orderBy: { createdAt: "asc" },
    }),
    prisma.faqItem.findMany({
      where: { tenantId: session.user.tenantId },
      orderBy: { createdAt: "asc" },
    }),
    prisma.tenant.findUnique({ where: { id: session.user.tenantId } }),
  ]);

  const serializableServices = services.map((s) => ({
    ...s,
    startingPrice: s.startingPrice != null ? Number(s.startingPrice) : null,
  }));

  return (
    <div>
      <PageHeader
        title="Knowledge Base"
        description="What your AI Employee is allowed to know and say about your business."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Stethoscope size={16} strokeWidth={2} className="text-brand-dark" />
            <CardTitle>Services</CardTitle>
          </CardHeader>
          <CardBody>
            <ServiceList services={serializableServices} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <HelpCircle size={16} strokeWidth={2} className="text-brand-dark" />
            <CardTitle>FAQ</CardTitle>
          </CardHeader>
          <CardBody>
            <FaqList faqItems={faqItems} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Building2 size={16} strokeWidth={2} className="text-brand-dark" />
            <CardTitle>Business Information</CardTitle>
          </CardHeader>
          <CardBody>
            {tenant?.businessHours ? (
              <p className="text-sm text-slate-700">
                Working hours, address and contact details are configured.{" "}
                <Link href="/settings" className="font-medium text-brand hover:text-brand-dark">
                  View in Settings →
                </Link>
              </p>
            ) : (
              <EmptyState
                title="Not set up yet"
                description="Working hours, address, contact details and policies configured during onboarding will appear here."
              />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <FileText size={16} strokeWidth={2} className="text-brand-dark" />
            <CardTitle>Documents</CardTitle>
          </CardHeader>
          <CardBody>
            <EmptyState
              icon={<FileText size={20} strokeWidth={2} />}
              title="No documents yet"
              description="Upload PDFs, Word docs or text files — they'll be indexed so your AI Employee can search them."
            />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
