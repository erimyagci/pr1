import { CalendarClock } from "lucide-react";

import { requireOnboardedSession } from "@/lib/session";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/ui/empty-state";

export default async function AppointmentsPage() {
  await requireOnboardedSession();

  return (
    <div>
      <PageHeader
        title="Appointments"
        description="Appointments booked by your AI Employee and your team."
      />
      <EmptyState
        icon={<CalendarClock size={22} strokeWidth={2} />}
        title="No appointments yet"
        description="When a customer books a slot, it will appear here with the service, date, time and assigned professional."
      />
    </div>
  );
}
