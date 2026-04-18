import { CATALOG } from "@/data/catalog";
import { OPPORTUNITIES } from "@/data/opportunities";
import {
  ActivityInput,
  AwardInput,
  CatalogItem,
  Opportunity,
  UserProfile,
} from "./types";
import { ContextResult, ProfileSummary } from "./scoring";
import { computeFit } from "./fit";

// Rubric-traceable, deterministic "AI coach" stand-in.
// Replace the internals with an LLM call when you add an AI key — keep the shape.

export interface CoachRecommendation {
  kind:
    | "strengthen_commitment"
    | "convert_to_output"
    | "seek_validation"
    | "seek_local_leadership"
    | "low_cost_alternative"
    | "adjacent_opportunity"
    | "seek_depth"
    | "seek_breadth";
  title: string;
  reason: string;
  expectedPayoff: string;
  timeIntensity: 1 | 2 | 3 | 4 | 5;
  costIntensity: 1 | 2 | 3 | 4 | 5;
  urgency: "this_week" | "this_month" | "this_quarter" | "this_year";
  fitScore: number; // 0..100
  realism: "high" | "moderate" | "stretch";
  links: { label: string; href: string }[];
  traces: string[]; // which rubric dims this ties back to
}

export interface CoachOutput {
  summary: string[];
  strengths: string[];
  gaps: string[];
  nearTerm: CoachRecommendation[]; // 30 days
  mediumTerm: CoachRecommendation[]; // 90 days
  matchedOpportunities: Opportunity[];
  notes: string[]; // guardrails + uncertainty notes
}

function matchesInterest(tags: string[], interests?: string[]) {
  if (!interests?.length) return true;
  return tags.some((t) => interests.includes(t));
}

export function runCoach({
  profile,
  activities,
  awards,
  summary,
  context,
}: {
  profile: UserProfile;
  activities: ActivityInput[];
  awards: AwardInput[];
  summary: ProfileSummary;
  context: ContextResult;
}): CoachOutput {
  const notes: string[] = [];
  notes.push(
    "I can't predict admissions outcomes, and scores here are advisory, not official."
  );
  if (activities.length < 3)
    notes.push("You have few items logged, so confidence on recommendations is lower.");
  if (!profile.intendedInterestTags?.length)
    notes.push("Interest tags not set — set them to improve narrative and fit matching.");

  // Matched opportunities (use fit)
  const matched = OPPORTUNITIES.map((o) => ({ opp: o, fit: computeFit(o, profile, context) }))
    .filter((x) => x.opp.status !== "closed")
    .sort((a, b) => b.fit.score - a.fit.score)
    .slice(0, 6)
    .map((x) => x.opp);

  // Recommendations
  const nearTerm: CoachRecommendation[] = [];
  const mediumTerm: CoachRecommendation[] = [];

  // Gap-driven recs
  const hasFounderish = activities.some((a) => a.isSelfDirected || a.isFounder);
  if (!hasFounderish) {
    nearTerm.push({
      kind: "convert_to_output",
      title: "Ship one small self-directed output this month",
      reason:
        "No self-directed or founder-tagged item yet. Even one small public output moves your Initiative and Evidence dimensions noticeably.",
      expectedPayoff:
        "Initiative +10 to +15, Evidence +5 to +10 on new activity; unlocks competition-eligibility in several paths.",
      timeIntensity: 2,
      costIntensity: 1,
      urgency: "this_month",
      fitScore: 82,
      realism: "high",
      links: [
        { label: "Self-taught public portfolio pattern", href: "#self-taught-portfolio" },
      ],
      traces: ["initiative (16)", "evidence (8)", "impact (22)"],
    });
  }

  const hasDepth = activities.some(
    (a) => a.endGrade - a.startGrade >= 2 && a.hoursPerWeek >= 4
  );
  if (!hasDepth && activities.length > 0) {
    mediumTerm.push({
      kind: "seek_depth",
      title: "Pick one anchor and deepen it for the next two terms",
      reason: "Commitment reads thin across items. One sustained thread beats many shallow ones.",
      expectedPayoff: "Commitment +10 to +20 on the chosen item, and Narrative Fit coherence gain.",
      timeIntensity: 3,
      costIntensity: 1,
      urgency: "this_quarter",
      fitScore: 75,
      realism: "high",
      links: [],
      traces: ["commitment (14)", "narrative fit (5)"],
    });
  }

  const hasExternalScope = activities.some(
    (a) => a.level === "regional" || a.level === "state" || a.level === "national" || a.level === "international"
  );
  if (!hasExternalScope) {
    nearTerm.push({
      kind: "seek_validation",
      title: "Enter one regional competition this cycle",
      reason:
        "No regional+ scope yet. External validation lifts Prestige and Scope without requiring a prestige-heavy spike.",
      expectedPayoff: "Scope +10 to +20; creates a visible credential if placed.",
      timeIntensity: 2,
      costIntensity: 2,
      urgency: "this_month",
      fitScore: 78,
      realism: "moderate",
      links: [{ label: "AMC / AIME pathway", href: "#amc-aime-usamo" }],
      traces: ["scope (8)", "prestige (12)", "selectivity"],
    });
  }

  // Low-cost alternatives for constrained profiles
  if (context.opportunityContextScore >= 0.2) {
    nearTerm.push({
      kind: "low_cost_alternative",
      title: "Lean into free / remote pathways with strong signal",
      reason:
        "Your context profile has meaningful access constraints. Free/remote pathways like USACO, AMC, and Scholastic give high signal for low cost.",
      expectedPayoff: "Evidence and Scope gains without travel or tuition.",
      timeIntensity: 2,
      costIntensity: 1,
      urgency: "this_month",
      fitScore: 84,
      realism: "high",
      links: [
        { label: "USACO", href: "#usaco" },
        { label: "AMC pathway", href: "#amc-aime-usamo" },
        { label: "Scholastic Art & Writing", href: "#scholastic-awards" },
      ],
      traces: ["scope (8)", "evidence (8)", "selectivity"],
    });
  }

  // Interest-based adjacency
  const interests = profile.intendedInterestTags ?? [];
  const interestCatalog: CatalogItem[] = CATALOG.filter((c) =>
    interests.length === 0
      ? true
      : interests.includes(c.category as any) ||
        c.majorFitTags.some((m) => interests.includes(m as any))
  );
  const topCatalog = interestCatalog.slice(0, 3);
  topCatalog.forEach((c) => {
    mediumTerm.push({
      kind: "adjacent_opportunity",
      title: `Explore: ${c.title}`,
      reason: `Aligned with your interests and rated Tier ${c.absoluteTier} in the catalog.`,
      expectedPayoff: `Possible Scope and Prestige gain. Cost barrier ${c.costBarrierScore}/5.`,
      timeIntensity: 3,
      costIntensity: c.costBarrierScore,
      urgency: "this_quarter",
      fitScore: 70,
      realism: c.selectivityScore >= 4 ? "stretch" : "moderate",
      links: c.officialUrl ? [{ label: "Official site", href: c.officialUrl }] : [],
      traces: ["prestige (12)", "scope (8)", "narrative fit (5)"],
    });
  });

  // Strengthen existing top activity
  if (summary.topActivity) {
    const top = activities.find((a) => a.id === summary.topActivity!.id);
    if (top && top.evidenceQuality < 4) {
      nearTerm.push({
        kind: "strengthen_commitment",
        title: `Strengthen evidence on "${top.title}"`,
        reason: "Evidence quality is your weakest lever on this item. Links/proof close that gap fast.",
        expectedPayoff: "Evidence +10 to +15 on this item, small overall lift.",
        timeIntensity: 1,
        costIntensity: 1,
        urgency: "this_week",
        fitScore: 88,
        realism: "high",
        links: [],
        traces: ["evidence (8)"],
      });
    }
  }

  const strengths = summary.strengths.slice();
  const gaps = summary.gaps.slice();

  const summaryLines: string[] = [];
  summaryLines.push(
    `Your context-adjusted profile strength is around ${summary.adjusted.toFixed(
      0
    )}/100, with a similar-opportunity cohort read near ${summary.cohortPercentileLike.toFixed(
      0
    )}/100.`
  );
  summaryLines.push(
    `Access profile: ${context.accessProfile.replace(/_/g, " ")}. Cohort: ${context.cohortLabel}.`
  );
  if (summary.themes.length) {
    summaryLines.push(`Strongest themes: ${summary.themes.join(", ")}.`);
  }
  summaryLines.push(
    "Remember: Yale explicitly says most admitted students do not have national awards — what matters most is impact at your level. Don't force a fake spike."
  );

  return {
    summary: summaryLines,
    strengths,
    gaps,
    nearTerm: nearTerm.slice(0, 3),
    mediumTerm: mediumTerm.slice(0, 3),
    matchedOpportunities: matched,
    notes,
  };
}
