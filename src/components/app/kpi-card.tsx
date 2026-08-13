import { LucideIcon } from "lucide-react";

import { Card, CardBody } from "@/components/ui/card";

export function KpiCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
}) {
  return (
    <Card>
      <CardBody className="flex items-center gap-4">
        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-lg bg-brand-light text-brand-dark">
          <Icon size={18} strokeWidth={2} />
        </div>
        <div>
          <p className="text-xs font-medium text-muted">{label}</p>
          <p className="mt-0.5 text-xl font-semibold text-slate-900">{value}</p>
        </div>
      </CardBody>
    </Card>
  );
}
