import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { WebChatWidget } from "@/components/widget/web-chat-widget";

export default async function WidgetPage({
  params,
}: {
  params: Promise<{ tenantId: string }>;
}) {
  const { tenantId } = await params;

  const [tenant, agentSettings, integration] = await Promise.all([
    prisma.tenant.findUnique({ where: { id: tenantId } }),
    prisma.agentSettings.findUnique({ where: { tenantId } }),
    prisma.integration.findFirst({ where: { tenantId, type: "WEB_CHAT" } }),
  ]);

  if (!tenant || integration?.status !== "CONNECTED") notFound();

  return (
    <div className="flex h-screen items-center justify-center bg-surface-muted p-4">
      <div className="h-[640px] w-full max-w-md overflow-hidden rounded-2xl border border-border shadow-lg">
        <WebChatWidget
          tenantId={tenant.id}
          companyName={tenant.name}
          agentName={agentSettings?.agentName ?? "AI Employee"}
          greeting={agentSettings?.greeting ?? null}
        />
      </div>
    </div>
  );
}
