import { Users } from "lucide-react";

import { requireOnboardedSession } from "@/lib/session";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/ui/empty-state";

export default async function LeadsPage() {
  await requireOnboardedSession();

  return (
    <div>
      <PageHeader
        title="Leads"
        description="Every lead your AI Employee captures, scored and ready to work."
      />
      <EmptyState
        icon={<Users size={22} strokeWidth={2} />}
        title="No leads yet"
        description="Leads created from conversations will appear here with contact details, lead score and status."
      />
    </div>
  );
}
