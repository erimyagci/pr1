import type { AgentSettings } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { findOrCreateCustomer } from "@/lib/customers";
import { calculateLeadScore } from "@/lib/lead-scoring";

export interface ToolContext {
  tenantId: string;
  conversationId: string;
  agentSettings: AgentSettings;
}

interface ToolResult {
  status: "SUCCESS" | "DENIED" | "FAILED";
  data: unknown;
}

function denied(reason: string): ToolResult {
  return { status: "DENIED", data: { error: reason } };
}

/**
 * Tool declarations passed to the model (Gemini Interactions API "function" tool
 * shape). Only tools implemented below are declared — the model is never given
 * a tool that could give discounts, change pricing, give medical advice, make
 * financial commitments, or delete records, so those actions are impossible by
 * construction rather than by prompt instruction alone.
 */
export const TOOL_DECLARATIONS = [
  {
    type: "function" as const,
    name: "search_knowledge",
    description:
      "Retrieve this business's full knowledge base (services with pricing/duration, and FAQ answers). Always call this before answering any question about services, pricing, or policies — never answer from assumption.",
    parameters: { type: "object", properties: {}, required: [] },
  },
  {
    type: "function" as const,
    name: "get_business_hours",
    description: "Retrieve the business's operating hours and timezone.",
    parameters: { type: "object", properties: {}, required: [] },
  },
  {
    type: "function" as const,
    name: "create_lead",
    description:
      "Create a lead record for the current conversation once you have at least one piece of customer information (name, phone, or email) or a clear service interest. Call this once per conversation; use update_lead afterwards.",
    parameters: {
      type: "object",
      properties: {
        name: { type: "string", description: "Customer's name, if known" },
        phone: { type: "string", description: "Customer's phone number, if known" },
        email: { type: "string", description: "Customer's email, if known" },
        interestedService: { type: "string", description: "The service the customer is asking about" },
        customerIntent: {
          type: "string",
          description: "Short summary of what the customer wants and urgency, e.g. 'wants implant consult within 2 weeks'",
        },
        askedAboutPricing: { type: "boolean", description: "True if the customer asked about price" },
      },
      required: [],
    },
  },
  {
    type: "function" as const,
    name: "update_lead",
    description:
      "Update the lead already linked to this conversation with new information learned from the customer. Only call this after create_lead has been called once in this conversation.",
    parameters: {
      type: "object",
      properties: {
        name: { type: "string" },
        phone: { type: "string" },
        email: { type: "string" },
        interestedService: { type: "string" },
        customerIntent: { type: "string" },
        askedAboutPricing: { type: "boolean" },
        appointmentStatus: {
          type: "string",
          description: "e.g. 'Requested — wants a slot next week'. Do not invent actual appointment times.",
        },
      },
      required: [],
    },
  },
  {
    type: "function" as const,
    name: "calculate_lead_score",
    description: "Get the current lead score and category (Cold/Warm/Hot/Very Hot) for this conversation's lead.",
    parameters: { type: "object", properties: {}, required: [] },
  },
  {
    type: "function" as const,
    name: "handover_to_human",
    description:
      "Transfer this conversation to a human team member and stop responding automatically. Always call this when the customer explicitly asks for a person, is upset or complains, requests a discount or exception, asks for medical/professional advice, or when you are not confident you can help.",
    parameters: {
      type: "object",
      properties: {
        reason: { type: "string", description: "Short reason for the handoff, shown to staff" },
      },
      required: ["reason"],
    },
  },
  {
    type: "function" as const,
    name: "add_internal_note",
    description: "Add an internal note to the lead for staff visibility. Requires a lead to already exist.",
    parameters: {
      type: "object",
      properties: {
        note: { type: "string" },
      },
      required: ["note"],
    },
  },
];

async function toolSearchKnowledge(ctx: ToolContext): Promise<ToolResult> {
  if (!ctx.agentSettings.canAnswerQuestions) {
    return denied("This AI Employee is not permitted to answer questions. Hand off to a human.");
  }

  const [services, faqItems] = await Promise.all([
    prisma.service.findMany({ where: { tenantId: ctx.tenantId }, orderBy: { createdAt: "asc" } }),
    prisma.faqItem.findMany({ where: { tenantId: ctx.tenantId }, orderBy: { createdAt: "asc" } }),
  ]);

  return {
    status: "SUCCESS",
    data: {
      services: services.map((s) => ({
        name: s.name,
        description: s.description,
        startingPrice: s.startingPrice != null ? Number(s.startingPrice) : null,
        duration: s.duration,
      })),
      faqItems: faqItems.map((f) => ({ question: f.question, answer: f.answer })),
      note:
        services.length === 0 && faqItems.length === 0
          ? "No knowledge base content has been configured yet — do not invent services, prices or policies."
          : undefined,
    },
  };
}

async function toolGetBusinessHours(ctx: ToolContext): Promise<ToolResult> {
  const tenant = await prisma.tenant.findUnique({ where: { id: ctx.tenantId } });
  return {
    status: "SUCCESS",
    data: { businessHours: tenant?.businessHours ?? null, timezone: tenant?.timezone ?? null },
  };
}

async function findLinkedLead(ctx: ToolContext) {
  const conversation = await prisma.conversation.findUnique({
    where: { id: ctx.conversationId },
    include: { lead: true, customer: true },
  });
  return conversation;
}

async function toolCreateLead(
  ctx: ToolContext,
  args: {
    name?: string;
    phone?: string;
    email?: string;
    interestedService?: string;
    customerIntent?: string;
    askedAboutPricing?: boolean;
  },
): Promise<ToolResult> {
  if (!ctx.agentSettings.createLeadsAutomatically || !ctx.agentSettings.canCreateLeads) {
    return denied("This AI Employee is not permitted to create leads automatically.");
  }

  const conversation = await findLinkedLead(ctx);
  if (!conversation) return { status: "FAILED", data: { error: "Conversation not found" } };

  if (conversation.leadId) {
    return { status: "SUCCESS", data: { leadId: conversation.leadId, note: "Lead already exists; use update_lead." } };
  }

  const customer = await findOrCreateCustomer(ctx.tenantId, {
    name: args.name,
    phone: args.phone,
    email: args.email,
  });

  const scoreInput = {
    interestedService: args.interestedService,
    name: args.name,
    phone: args.phone,
    customerIntent: args.customerIntent,
    askedAboutPricing: args.askedAboutPricing,
  };

  const lead = await prisma.lead.create({
    data: {
      tenantId: ctx.tenantId,
      customerId: customer?.id,
      name: args.name || null,
      phone: args.phone || null,
      email: args.email || null,
      source: conversation.channel === "WHATSAPP" ? "WHATSAPP" : conversation.channel === "INSTAGRAM" ? "INSTAGRAM" : "WEB",
      interestedService: args.interestedService || null,
      customerIntent: args.customerIntent || null,
      askedAboutPricing: Boolean(args.askedAboutPricing),
      score: calculateLeadScore(scoreInput),
      lastInteractionAt: new Date(),
    },
  });

  await prisma.conversation.update({
    where: { id: ctx.conversationId },
    data: { leadId: lead.id, customerId: customer?.id, stage: "LEAD_CAPTURE" },
  });

  return { status: "SUCCESS", data: { leadId: lead.id, score: lead.score } };
}

async function toolUpdateLead(
  ctx: ToolContext,
  args: {
    name?: string;
    phone?: string;
    email?: string;
    interestedService?: string;
    customerIntent?: string;
    askedAboutPricing?: boolean;
    appointmentStatus?: string;
  },
): Promise<ToolResult> {
  if (!ctx.agentSettings.canUpdateLeads) {
    return denied("This AI Employee is not permitted to update leads.");
  }

  const conversation = await findLinkedLead(ctx);
  if (!conversation?.leadId) {
    return { status: "FAILED", data: { error: "No lead linked to this conversation yet — call create_lead first." } };
  }

  const existing = await prisma.lead.findUnique({ where: { id: conversation.leadId } });
  if (!existing) return { status: "FAILED", data: { error: "Lead not found" } };

  const merged = {
    name: args.name ?? existing.name,
    phone: args.phone ?? existing.phone,
    interestedService: args.interestedService ?? existing.interestedService,
    customerIntent: args.customerIntent ?? existing.customerIntent,
    askedAboutPricing: args.askedAboutPricing ?? existing.askedAboutPricing,
    appointmentStatus: args.appointmentStatus ?? existing.appointmentStatus,
    matchesTargetProfile: existing.matchesTargetProfile,
  };

  let customerId = existing.customerId;
  if (args.phone || args.email) {
    const customer = await findOrCreateCustomer(ctx.tenantId, {
      name: merged.name,
      phone: args.phone ?? existing.phone,
      email: args.email ?? existing.email,
    });
    customerId = customer?.id ?? customerId;
  }

  const lead = await prisma.lead.update({
    where: { id: existing.id },
    data: {
      ...merged,
      email: args.email ?? existing.email,
      customerId,
      score: calculateLeadScore(merged),
      lastInteractionAt: new Date(),
    },
  });

  return { status: "SUCCESS", data: { leadId: lead.id, score: lead.score } };
}

async function toolCalculateLeadScore(ctx: ToolContext): Promise<ToolResult> {
  const conversation = await findLinkedLead(ctx);
  if (!conversation?.leadId) {
    return { status: "SUCCESS", data: { hasLead: false } };
  }
  const lead = await prisma.lead.findUnique({ where: { id: conversation.leadId } });
  return { status: "SUCCESS", data: { hasLead: true, score: lead?.score ?? 0 } };
}

async function toolHandoverToHuman(ctx: ToolContext, args: { reason: string }): Promise<ToolResult> {
  await prisma.conversation.update({
    where: { id: ctx.conversationId },
    data: { status: "HUMAN", stage: "HUMAN_HANDOFF", aiPaused: true },
  });

  await prisma.message.create({
    data: {
      tenantId: ctx.tenantId,
      conversationId: ctx.conversationId,
      sender: "SYSTEM",
      content: `Transferred to a human team member: ${args.reason}`,
    },
  });

  return { status: "SUCCESS", data: { handedOff: true } };
}

async function toolAddInternalNote(ctx: ToolContext, args: { note: string }): Promise<ToolResult> {
  if (!ctx.agentSettings.canUpdateLeads) {
    return denied("This AI Employee is not permitted to update leads.");
  }

  const conversation = await findLinkedLead(ctx);
  if (!conversation?.leadId) {
    return { status: "FAILED", data: { error: "No lead linked to this conversation yet." } };
  }

  const existing = await prisma.lead.findUnique({ where: { id: conversation.leadId } });
  const notes = [existing?.notes, args.note].filter(Boolean).join("\n");
  await prisma.lead.update({ where: { id: conversation.leadId }, data: { notes } });

  return { status: "SUCCESS", data: { added: true } };
}

const HANDLERS: Record<string, (ctx: ToolContext, args: never) => Promise<ToolResult>> = {
  search_knowledge: toolSearchKnowledge,
  get_business_hours: toolGetBusinessHours,
  create_lead: toolCreateLead,
  update_lead: toolUpdateLead,
  calculate_lead_score: toolCalculateLeadScore,
  handover_to_human: toolHandoverToHuman,
  add_internal_note: toolAddInternalNote,
};

export async function executeTool(
  toolName: string,
  args: Record<string, unknown>,
  ctx: ToolContext,
): Promise<ToolResult> {
  const handler = HANDLERS[toolName];
  if (!handler) {
    return { status: "FAILED", data: { error: `Unknown tool: ${toolName}` } };
  }

  let result: ToolResult;
  try {
    result = await handler(ctx, args as never);
  } catch (err) {
    result = { status: "FAILED", data: { error: err instanceof Error ? err.message : "Tool execution failed" } };
  }

  await prisma.toolCall.create({
    data: {
      tenantId: ctx.tenantId,
      conversationId: ctx.conversationId,
      toolName,
      input: args as object,
      output: result.data as object,
      status: result.status,
    },
  });

  return result;
}
