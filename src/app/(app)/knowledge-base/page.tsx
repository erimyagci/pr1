import { Stethoscope, HelpCircle, Building2, FileText } from "lucide-react";

import { requireOnboardedSession } from "@/lib/session";
import { PageHeader } from "@/components/app/page-header";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

export default async function KnowledgeBasePage() {
  await requireOnboardedSession();

  return (
    <div>
      <PageHeader
        title="Knowledge Base"
        description="What your AI Employee is allowed to know and say about your business."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Services</CardTitle>
          </CardHeader>
          <CardBody>
            <EmptyState
              icon={<Stethoscope size={20} strokeWidth={2} />}
              title="No services yet"
              description="Add the services you offer, with pricing and duration, so your AI Employee can answer accurately."
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>FAQ</CardTitle>
          </CardHeader>
          <CardBody>
            <EmptyState
              icon={<HelpCircle size={20} strokeWidth={2} />}
              title="No FAQs yet"
              description="Common customer questions and their approved answers will live here."
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Business Information</CardTitle>
          </CardHeader>
          <CardBody>
            <EmptyState
              icon={<Building2 size={20} strokeWidth={2} />}
              title="Not set up yet"
              description="Working hours, address, contact details and policies configured during onboarding will appear here."
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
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
