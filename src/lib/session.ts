import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

/** Requires an authenticated session; redirects to /login otherwise. */
export async function requireSession() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  return session;
}

/**
 * Requires an authenticated session AND a tenant that has completed
 * onboarding. Use this at the top of the authenticated app layout so
 * every page under it is tenant-scoped and onboarding-complete.
 */
export async function requireOnboardedSession() {
  const session = await requireSession();

  const tenant = await prisma.tenant.findUnique({
    where: { id: session.user.tenantId },
    select: { onboardingCompleted: true },
  });

  if (!tenant) {
    redirect("/login");
  }

  if (!tenant.onboardingCompleted) {
    redirect("/onboarding");
  }

  return session;
}
