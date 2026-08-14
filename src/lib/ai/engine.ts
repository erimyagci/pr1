import { prisma } from "@/lib/prisma";
import { genAI, GEMINI_MODEL } from "@/lib/ai/gemini-client";
import { buildSystemPrompt } from "@/lib/ai/system-prompt";
import { TOOL_DECLARATIONS, executeTool, type ToolContext } from "@/lib/ai/tools";

const MAX_TOOL_ROUNDS = 6;

/**
 * NOTE: the shape read from the Gemini Interactions API response below
 * (`steps`/`outputs`, `function_call`, `model_output`) is based on the
 * @google/genai SDK's type definitions and README examples, not a verified
 * live call — the API key wired in during development had no billing
 * credits. If extraction ever returns null/empty in production, log the raw
 * interaction object first; the shape is the most likely culprit.
 */

// Minimal shape we rely on — avoids depending on exact SDK output typings,
// which vary between the documented examples and the strict .d.ts.
interface InteractionStepLike {
  type?: string;
  id?: string;
  name?: string;
  arguments?: Record<string, unknown>;
  // ModelOutputStep.content is an array of content-part objects, each with
  // its own `type` — text parts carry `text` directly (no nested `parts`).
  content?: Array<{ type?: string; text?: string }>;
  text?: string;
}
interface InteractionLike {
  id: string;
  steps?: InteractionStepLike[];
  outputs?: InteractionStepLike[];
}

function stepsOf(interaction: InteractionLike): InteractionStepLike[] {
  return interaction.steps ?? interaction.outputs ?? [];
}

function extractFunctionCalls(interaction: InteractionLike) {
  return stepsOf(interaction).filter((s) => s.type === "function_call");
}

function extractText(interaction: InteractionLike): string {
  const steps = stepsOf(interaction);
  const textParts: string[] = [];

  for (const step of steps) {
    if (step.type === "function_call") continue;
    if (typeof step.text === "string") {
      textParts.push(step.text);
      continue;
    }
    if (Array.isArray(step.content)) {
      for (const c of step.content) {
        if (c.type === "text" && typeof c.text === "string") textParts.push(c.text);
      }
    }
  }

  return textParts.join("\n").trim();
}

export async function runAiTurn(conversationId: string): Promise<{ replyText: string }> {
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: { lead: true },
  });
  if (!conversation) throw new Error("Conversation not found");
  if (conversation.status !== "AI" || conversation.aiPaused) {
    throw new Error("This conversation is not currently handled by the AI Employee");
  }

  const [tenant, agentSettings] = await Promise.all([
    prisma.tenant.findUniqueOrThrow({ where: { id: conversation.tenantId } }),
    prisma.agentSettings.findUniqueOrThrow({ where: { tenantId: conversation.tenantId } }),
  ]);

  const lastMessage = await prisma.message.findFirst({
    where: { conversationId, sender: "CUSTOMER" },
    orderBy: { createdAt: "desc" },
  });
  if (!lastMessage) throw new Error("No customer message to respond to");

  const systemPrompt = buildSystemPrompt({ tenant, agentSettings, lead: conversation.lead });
  const ctx: ToolContext = { tenantId: conversation.tenantId, conversationId, agentSettings };

  let interaction = (await genAI.interactions.create({
    model: GEMINI_MODEL,
    system_instruction: systemPrompt,
    tools: TOOL_DECLARATIONS,
    input: lastMessage.content,
    previous_interaction_id: conversation.lastInteractionId ?? undefined,
  })) as unknown as InteractionLike;

  const calledTools = new Set<string>();

  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const functionCalls = extractFunctionCalls(interaction);
    if (functionCalls.length === 0) break;

    const results = await Promise.all(
      functionCalls.map(async (call) => {
        calledTools.add(call.name ?? "");
        const result = await executeTool(call.name ?? "", call.arguments ?? {}, ctx);
        return {
          type: "function_result" as const,
          name: call.name ?? "",
          call_id: call.id ?? "",
          result: JSON.stringify(result.data),
        };
      }),
    );

    interaction = (await genAI.interactions.create({
      model: GEMINI_MODEL,
      previous_interaction_id: interaction.id,
      input: results,
    })) as unknown as InteractionLike;
  }

  await prisma.conversation.update({
    where: { id: conversationId },
    data: { lastInteractionId: interaction.id },
  });

  if (calledTools.has("create_lead") || calledTools.has("update_lead")) {
    const current = await prisma.conversation.findUnique({ where: { id: conversationId } });
    if (current && !["HUMAN_HANDOFF", "RESOLUTION"].includes(current.stage)) {
      await prisma.conversation.update({
        where: { id: conversationId },
        data: { stage: "LEAD_CAPTURE" },
      });
    }
  } else if (calledTools.has("search_knowledge")) {
    const current = await prisma.conversation.findUnique({ where: { id: conversationId } });
    if (current?.stage === "GREETING") {
      await prisma.conversation.update({ where: { id: conversationId }, data: { stage: "INFORMATION" } });
    }
  }

  const replyText = extractText(interaction);
  return { replyText: replyText || "Üzgünüm, şu anda yanıt oluşturamadım. Sizi bir ekip üyemize yönlendireyim mi?" };
}
