import { z } from "zod";

const emptyToUndefined = (val: unknown) => (val === "" ? undefined : val);

export const serviceInputSchema = z.object({
  name: z.string().min(1, "Service name is required").max(200),
  description: z.string().max(1000).optional().or(z.literal("")),
  startingPrice: z.preprocess(
    emptyToUndefined,
    z.coerce.number().nonnegative().optional(),
  ),
  duration: z.string().max(100).optional().or(z.literal("")),
  notes: z.string().max(1000).optional().or(z.literal("")),
});
export type ServiceInput = z.infer<typeof serviceInputSchema>;

export const faqInputSchema = z.object({
  question: z.string().min(1, "Question is required").max(300),
  answer: z.string().min(1, "Answer is required").max(2000),
});
export type FaqInput = z.infer<typeof faqInputSchema>;
