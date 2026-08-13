import { z } from "zod";

export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

export const TONE_OPTIONS = [
  { value: "PROFESSIONAL", label: "Professional" },
  { value: "FRIENDLY", label: "Friendly" },
  { value: "PREMIUM", label: "Premium" },
  { value: "INFORMATIVE", label: "Informative" },
] as const;

export const LANGUAGE_OPTIONS = [
  { value: "tr", label: "Turkish" },
  { value: "en", label: "English" },
] as const;

export const onboardingSchema = z.object({
  company: z.object({
    companyName: z.string().min(2, "Company name is required").max(160),
    industry: z.string().min(1, "Select an industry"),
    website: z.union([z.literal(""), z.string().url("Enter a valid URL")]).optional(),
    phone: z.string().max(40).optional().or(z.literal("")),
    email: z.union([z.literal(""), z.string().email("Enter a valid email")]).optional(),
    address: z.string().max(300).optional().or(z.literal("")),
    timezone: z.string().min(1),
    businessDays: z.array(z.enum(WEEKDAYS)).min(1, "Select at least one business day"),
    openTime: z.string().min(1, "Set an opening time"),
    closeTime: z.string().min(1, "Set a closing time"),
  }),
  agent: z.object({
    agentName: z.string().min(1, "Give your AI Employee a name").max(60),
    tone: z.enum(["PROFESSIONAL", "FRIENDLY", "PREMIUM", "INFORMATIVE"]),
    language: z.string().min(2),
    servicesDescription: z.string().min(1, "Describe the services you provide").max(2000),
    targetCustomerDescription: z.string().min(1, "Describe your target customers").max(2000),
    handoffInstructions: z.string().max(2000).optional().or(z.literal("")),
  }),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;
