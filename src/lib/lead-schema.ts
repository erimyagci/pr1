import { z } from "zod";

export const LEAD_SOURCES = ["WHATSAPP", "WEB", "INSTAGRAM", "MANUAL", "OTHER"] as const;
export const LEAD_STATUSES = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "HOT",
  "APPOINTMENT_BOOKED",
  "WON",
  "LOST",
] as const;

const emptyToUndefined = (val: unknown) => (val === "" ? undefined : val);

export const leadInputSchema = z.object({
  name: z.string().max(160).optional().or(z.literal("")),
  phone: z.string().max(40).optional().or(z.literal("")),
  email: z.preprocess(emptyToUndefined, z.string().email().optional()),
  source: z.enum(LEAD_SOURCES).default("MANUAL"),
  interestedService: z.string().max(200).optional().or(z.literal("")),
  customerIntent: z.string().max(500).optional().or(z.literal("")),
  askedAboutPricing: z.boolean().optional().default(false),
  matchesTargetProfile: z.boolean().optional().default(false),
  appointmentStatus: z.string().max(100).optional().or(z.literal("")),
  status: z.enum(LEAD_STATUSES).default("NEW"),
  notes: z.string().max(2000).optional().or(z.literal("")),
  assignedEmployeeId: z.preprocess(emptyToUndefined, z.string().optional()),
});

export type LeadInput = z.infer<typeof leadInputSchema>;

export const leadUpdateSchema = leadInputSchema.partial();
export type LeadUpdateInput = z.infer<typeof leadUpdateSchema>;
