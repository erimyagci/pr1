import { z } from "zod";

export const CONVERSATION_CHANNELS = [
  "WHATSAPP",
  "WEB",
  "INSTAGRAM",
  "FACEBOOK",
  "EMAIL",
  "VOICE",
] as const;

const emptyToUndefined = (val: unknown) => (val === "" ? undefined : val);

export const newConversationSchema = z.object({
  channel: z.enum(CONVERSATION_CHANNELS).default("WEB"),
  customerName: z.string().max(160).optional().or(z.literal("")),
  customerPhone: z.string().max(40).optional().or(z.literal("")),
  customerEmail: z.preprocess(emptyToUndefined, z.string().email().optional()),
  initialMessage: z.string().max(4000).optional().or(z.literal("")),
});
export type NewConversationInput = z.infer<typeof newConversationSchema>;

export const conversationUpdateSchema = z.object({
  status: z.enum(["AI", "HUMAN", "RESOLVED"]).optional(),
  stage: z
    .enum([
      "GREETING",
      "INTENT_DISCOVERY",
      "INFORMATION",
      "QUALIFICATION",
      "LEAD_CAPTURE",
      "APPOINTMENT_INTENT",
      "APPOINTMENT_BOOKING",
      "FOLLOW_UP",
      "HUMAN_HANDOFF",
      "RESOLUTION",
    ])
    .optional(),
  aiPaused: z.boolean().optional(),
  assignedUserId: z.preprocess(emptyToUndefined, z.string().optional()),
});
export type ConversationUpdateInput = z.infer<typeof conversationUpdateSchema>;

export const newMessageSchema = z.object({
  content: z.string().min(1, "Message cannot be empty").max(4000),
  sender: z.enum(["CUSTOMER", "HUMAN"]).default("HUMAN"),
});
export type NewMessageInput = z.infer<typeof newMessageSchema>;
