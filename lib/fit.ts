import { Opportunity, UserProfile } from "./types";
import { ContextResult } from "./scoring";

export interface OpportunityFit {
  score: number; // 0..100
  reasons: string[];
  urgency: "past" | "urgent" | "soon" | "open";
  daysUntilDeadline?: number;
}

export function computeFit(
  opp: Opportunity,
  profile: UserProfile,
  ctx: ContextResult
): OpportunityFit {
  const reasons: string[] = [];
  let score = 50;

  // Grade band
  if (profile.grade) {
    if (profile.grade < opp.minGrade || profile.grade > opp.maxGrade) {
      score -= 25;
      reasons.push(`Grade band is ${opp.minGrade}–${opp.maxGrade}; you selected grade ${profile.grade}.`);
    } else {
      score += 6;
    }
  }

  // Interest alignment
  const interestHit = profile.intendedInterestTags?.includes(opp.category);
  if (interestHit) {
    score += 14;
    reasons.push(`Matches your interest in ${opp.category}.`);
  }

  // Narrative alignment
  const narrativeHits = profile.narrativeTags?.filter((t) => opp.narrativeFitTags.includes(t)) ?? [];
  if (narrativeHits.length) {
    score += Math.min(12, narrativeHits.length * 6);
    reasons.push(`Aligns with narrative: ${narrativeHits.join(", ")}.`);
  }

  // Major alignment
  const majorHit =
    profile.intendedMajorTags?.some((m) =>
      opp.majorFitTags.some((t) => t.includes(m.toLowerCase()) || m.toLowerCase().includes(t))
    ) ?? false;
  if (majorHit) {
    score += 6;
    reasons.push("Tagged for your intended major area.");
  }

  // Cost/budget
  if (profile.prefersLowCost && (opp.costBand === "free" || opp.costBand === "low")) {
    score += 8;
    reasons.push("Low/no-cost option matches your budget preference.");
  }
  if (profile.prefersPaid && opp.paidFlag) {
    score += 8;
    reasons.push("Paid opportunity matches your preference.");
  }
  if (opp.costBand === "high" && profile.budgetSensitivity && profile.budgetSensitivity >= 4) {
    score -= 10;
    reasons.push("High cost is a concern given your budget sensitivity. Check aid availability.");
  }
  if (opp.aidAvailable && profile.budgetSensitivity && profile.budgetSensitivity >= 4) {
    score += 5;
  }

  // Virtual preference
  if (profile.prefersVirtual && opp.virtualFlag) {
    score += 6;
    reasons.push("Virtual format matches your preference.");
  }

  // Context uplift: constrained students get a bump toward free / remote / paid
  if (
    ctx.opportunityContextScore >= 0.25 &&
    (opp.costBand === "free" || opp.paidFlag || opp.virtualFlag)
  ) {
    score += 6;
    reasons.push("Fits your access profile — low-barrier format.");
  }

  // Status handling
  if (opp.status === "closed") {
    score -= 30;
    reasons.push("Currently closed — tracked for next cycle.");
  }
  if (opp.status === "closing_soon") {
    score += 4;
    reasons.push("Closing soon — move quickly if interested.");
  }

  // Deadline urgency
  let urgency: OpportunityFit["urgency"] = "open";
  let daysUntilDeadline: number | undefined;
  if (opp.deadline) {
    const now = Date.now();
    const d = new Date(opp.deadline).getTime();
    daysUntilDeadline = Math.round((d - now) / (1000 * 60 * 60 * 24));
    if (daysUntilDeadline < 0) urgency = "past";
    else if (daysUntilDeadline <= 10) urgency = "urgent";
    else if (daysUntilDeadline <= 30) urgency = "soon";
  } else if (opp.rolling) {
    urgency = "open";
  }

  return {
    score: Math.max(0, Math.min(100, score)),
    reasons,
    urgency,
    daysUntilDeadline,
  };
}
