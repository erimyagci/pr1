import { z } from "zod";

export const publicChatSchema = z.object({
  tenantId: z.string().min(1),
  conversationId: z.string().optional(),
  message: z.string().min(1, "Message cannot be empty").max(4000),
});
export type PublicChatInput = z.infer<typeof publicChatSchema>;
