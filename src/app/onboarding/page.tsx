import { redirect } from "next/navigation";

import { requireSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { OnboardingWizard } from "@/components/onboarding/wizard";

export default async function OnboardingPage() {
  const session = await requireSession();

  const tenant = await prisma.tenant.findUnique({
    where: { id: session.user.tenantId },
    include: { agentSettings: true },
  });

  if (!tenant) redirect("/login");
  if (tenant.onboardingCompleted) redirect("/dashboard");

  return (
    <div className="flex min-h-screen flex-col items-center bg-surface-muted px-6 py-12">
      <div className="mb-8 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-sm font-bold text-white">
          AI
        </span>
        <span className="text-base font-semibold text-slate-900">AI Digital Employee</span>
      </div>
      <OnboardingWizard tenant={tenant} />
    </div>
  );
}
