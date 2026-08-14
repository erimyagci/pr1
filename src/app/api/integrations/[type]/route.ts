import { NextResponse } from "next/server";
import { z } from "zod";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  status: z.enum(["CONNECTED", "DISABLED", "NOT_CONNECTED"]),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ type: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { type } = await params;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const existing = await prisma.integration.findFirst({
    where: { tenantId: session.user.tenantId, type: type as never },
  });
  if (!existing) {
    return NextResponse.json({ error: "Integration not found" }, { status: 404 });
  }

  const integration = await prisma.integration.update({
    where: { id: existing.id },
    data: { status: parsed.data.status },
  });

  return NextResponse.json({ integration });
}
