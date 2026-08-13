import { requireOnboardedSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/app/page-header";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { ChangePasswordForm } from "@/components/app/change-password-form";

const DAY_LABELS: Record<string, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

export default async function SettingsPage() {
  const session = await requireOnboardedSession();

  const [tenant, user] = await Promise.all([
    prisma.tenant.findUnique({ where: { id: session.user.tenantId } }),
    prisma.user.findUnique({ where: { id: session.user.id } }),
  ]);

  const businessHours = (tenant?.businessHours ?? {}) as Record<
    string,
    { open: string; close: string; closed: boolean }
  >;

  return (
    <div>
      <PageHeader title="Settings" description="Manage your company profile and account." />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Company profile</CardTitle>
          </CardHeader>
          <CardBody className="space-y-3 text-sm">
            <Row label="Company name" value={tenant?.name} />
            <Row label="Industry" value={tenant?.industry} />
            <Row label="Website" value={tenant?.website} />
            <Row label="Phone" value={tenant?.phone} />
            <Row label="Email" value={tenant?.email} />
            <Row label="Address" value={tenant?.address} />
            <Row label="Timezone" value={tenant?.timezone} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Business hours</CardTitle>
          </CardHeader>
          <CardBody>
            {Object.keys(businessHours).length === 0 ? (
              <p className="text-sm text-muted">Not configured yet.</p>
            ) : (
              <div className="space-y-2 text-sm">
                {Object.entries(businessHours).map(([day, hours]) => (
                  <div key={day} className="flex items-center justify-between">
                    <span className="text-muted">{DAY_LABELS[day] ?? day}</span>
                    <span className="font-medium text-slate-900">
                      {hours.closed ? "Closed" : `${hours.open} – ${hours.close}`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your profile</CardTitle>
          </CardHeader>
          <CardBody className="space-y-3 text-sm">
            <Row label="Name" value={user?.name} />
            <Row label="Email" value={user?.email} />
            <Row label="Role" value={user?.role} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Change password</CardTitle>
          </CardHeader>
          <CardBody>
            <ChangePasswordForm />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-muted">{label}</span>
      <span className="font-medium text-slate-900">{value || "—"}</span>
    </div>
  );
}
