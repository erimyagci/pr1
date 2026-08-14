export const CHANNEL_LABELS: Record<string, string> = {
  WHATSAPP: "WhatsApp",
  WEB: "Web Chat",
  INSTAGRAM: "Instagram",
  FACEBOOK: "Facebook",
  EMAIL: "Email",
  VOICE: "Voice",
};

export const CONVERSATION_STATUS_LABELS: Record<string, string> = {
  AI: "AI",
  HUMAN: "Human",
  RESOLVED: "Resolved",
};

export const CONVERSATION_STATUS_COLORS: Record<string, "brand" | "amber" | "green"> = {
  AI: "brand",
  HUMAN: "amber",
  RESOLVED: "green",
};

export const STAGE_LABELS: Record<string, string> = {
  GREETING: "Greeting",
  INTENT_DISCOVERY: "Intent Discovery",
  INFORMATION: "Information",
  QUALIFICATION: "Qualification",
  LEAD_CAPTURE: "Lead Capture",
  APPOINTMENT_INTENT: "Appointment Intent",
  APPOINTMENT_BOOKING: "Appointment Booking",
  FOLLOW_UP: "Follow-up",
  HUMAN_HANDOFF: "Human Handoff",
  RESOLUTION: "Resolution",
};
