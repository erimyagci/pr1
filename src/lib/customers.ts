import { prisma } from "@/lib/prisma";

/**
 * Finds an existing tenant customer by phone or email, or creates one.
 * Used whenever a lead or conversation captures contact details, so the
 * same person isn't duplicated across records.
 */
export async function findOrCreateCustomer(
  tenantId: string,
  info: { name?: string | null; phone?: string | null; email?: string | null },
) {
  const phone = info.phone?.trim() || null;
  const email = info.email?.trim() || null;
  const name = info.name?.trim() || null;

  if (!phone && !email) return null;

  const existing = await prisma.customer.findFirst({
    where: {
      tenantId,
      OR: [phone ? { phone } : undefined, email ? { email } : undefined].filter(
        (clause): clause is { phone: string } | { email: string } => Boolean(clause),
      ),
    },
  });

  if (existing) {
    if (name && !existing.name) {
      return prisma.customer.update({ where: { id: existing.id }, data: { name } });
    }
    return existing;
  }

  return prisma.customer.create({
    data: { tenantId, name, phone, email },
  });
}
