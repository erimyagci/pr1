export const STATUS_LABELS: Record<string, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  QUALIFIED: "Qualified",
  HOT: "Hot",
  APPOINTMENT_BOOKED: "Appointment Booked",
  WON: "Won",
  LOST: "Lost",
};

export const STATUS_COLORS: Record<string, "slate" | "blue" | "brand" | "amber" | "green" | "red"> = {
  NEW: "slate",
  CONTACTED: "blue",
  QUALIFIED: "brand",
  HOT: "amber",
  APPOINTMENT_BOOKED: "green",
  WON: "green",
  LOST: "red",
};

export const SOURCE_LABELS: Record<string, string> = {
  WHATSAPP: "WhatsApp",
  WEB: "Web",
  INSTAGRAM: "Instagram",
  MANUAL: "Manual",
  OTHER: "Other",
};

export const SCORE_CATEGORY_COLORS: Record<string, "slate" | "blue" | "amber" | "red"> = {
  Cold: "slate",
  Warm: "blue",
  Hot: "amber",
  "Very Hot": "red",
};
