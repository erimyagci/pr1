/**
 * Rules-based lead scoring (spec section 9). Intentionally not ML-driven —
 * each rule is a simple, auditable check so scoring stays configurable by
 * adjusting `points` or adding rules here.
 */

export interface ScorableLead {
  interestedService?: string | null;
  name?: string | null;
  phone?: string | null;
  customerIntent?: string | null;
  askedAboutPricing?: boolean;
  appointmentStatus?: string | null;
  matchesTargetProfile?: boolean;
}

interface ScoringRule {
  key: string;
  label: string;
  points: number;
  check: (lead: ScorableLead) => boolean;
}

export const LEAD_SCORING_RULES: ScoringRule[] = [
  {
    key: "service_identified",
    label: "Identified a service",
    points: 15,
    check: (lead) => Boolean(lead.interestedService?.trim()),
  },
  {
    key: "provided_name",
    label: "Provided their name",
    points: 10,
    check: (lead) => Boolean(lead.name?.trim()),
  },
  {
    key: "provided_phone",
    label: "Provided a phone number",
    points: 10,
    check: (lead) => Boolean(lead.phone?.trim()),
  },
  {
    key: "purchase_intent",
    label: "Purchase / service intent within 30 days",
    points: 20,
    check: (lead) => Boolean(lead.customerIntent?.trim()),
  },
  {
    key: "asked_pricing",
    label: "Asked about pricing",
    points: 10,
    check: (lead) => Boolean(lead.askedAboutPricing),
  },
  {
    key: "requested_appointment",
    label: "Requested an appointment",
    points: 25,
    check: (lead) => Boolean(lead.appointmentStatus?.trim()),
  },
  {
    key: "target_profile_match",
    label: "Matches target customer profile",
    points: 10,
    check: (lead) => Boolean(lead.matchesTargetProfile),
  },
];

export function calculateLeadScore(lead: ScorableLead): number {
  const raw = LEAD_SCORING_RULES.reduce(
    (total, rule) => total + (rule.check(lead) ? rule.points : 0),
    0,
  );
  return Math.min(100, raw);
}

export type LeadScoreCategory = "Cold" | "Warm" | "Hot" | "Very Hot";

export function scoreCategory(score: number): LeadScoreCategory {
  if (score <= 30) return "Cold";
  if (score <= 60) return "Warm";
  if (score <= 80) return "Hot";
  return "Very Hot";
}
