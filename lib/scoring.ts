import {
  ActivityInput,
  AwardInput,
  ScoreBreakdown,
  UserProfile,
} from "./types";

// ---- Shared helpers ----------------------------------------------------

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const clamp100 = (x: number) => Math.max(0, Math.min(100, x));

export function tierFromScore(score: number): ScoreBreakdown["tier"] {
  if (score >= 94) return "S++";
  if (score >= 88) return "S+";
  if (score >= 80) return "S";
  if (score >= 70) return "A";
  if (score >= 58) return "B";
  if (score >= 44) return "C";
  return "D";
}

// Approximate score for a given rank level 1..10 (used for score previews).
export function scoreFromRankLevel(level: number): number {
  const clamped = Math.max(1, Math.min(10, level));
  return 30 + (clamped - 1) * (70 / 9);
}

const LEVEL_SCORE: Record<ActivityInput["level"], number> = {
  school: 0.25,
  local: 0.4,
  regional: 0.6,
  state: 0.75,
  national: 0.9,
  international: 1.0,
};

const PLACEMENT_SCORE: Record<AwardInput["placement"], number> = {
  participation: 0.15,
  honorable_mention: 0.35,
  finalist: 0.6,
  third: 0.7,
  second: 0.82,
  first: 0.95,
  grand: 1.0,
};

// ---- Context (access profile) -----------------------------------------

export interface ContextResult {
  accessProfile: "high_access" | "moderate_access" | "constrained" | "highly_constrained";
  opportunityContextScore: number; // 0..1 where 1 = highest barriers
  cohortLabel: string;
  maxUplift: number; // 0..1 cap on adjusted boost
  notes: string[];
}

export function computeContext(profile: UserProfile): ContextResult {
  const notes: string[] = [];
  let barriers = 0;

  // Income contribution (optional — never required)
  switch (profile.incomeBand) {
    case "under_35k":
      barriers += 0.35;
      notes.push("Reported household income indicates meaningful resource constraints.");
      break;
    case "35k_75k":
      barriers += 0.2;
      notes.push("Reported household income is below national median for a family of four.");
      break;
    case "75k_125k":
      barriers += 0.05;
      break;
    case "125k_200k":
      barriers += 0.0;
      break;
    case "over_200k":
      barriers -= 0.05;
      break;
    default:
      break;
  }

  if (profile.firstGen) {
    barriers += 0.12;
    notes.push("First-generation status adds navigational load that mainstream pathways assume away.");
  }

  // School type/setting
  if (profile.schoolType === "public" || profile.schoolType === "charter") barriers += 0.04;
  if (profile.schoolType === "homeschool" || profile.schoolType === "online") {
    barriers += 0.06;
    notes.push("Outside traditional school structures, standard club/award pathways are less available.");
  }
  if (profile.schoolSetting === "rural") {
    barriers += 0.1;
    notes.push("Rural setting reduces proximity to regional competitions and paid internships.");
  }
  if (profile.schoolSetting === "town") barriers += 0.05;

  // Time constraints
  const hours = (profile.weeklyWorkHours ?? 0) + (profile.weeklyCaregivingHours ?? 0);
  if (hours >= 20) {
    barriers += 0.18;
    notes.push(
      "20+ weekly hours of paid work or caregiving. These are first-class commitments, not ‘missing’ time."
    );
  } else if (hours >= 10) {
    barriers += 0.1;
    notes.push("Substantial weekly work/caregiving load reduces available discretionary hours.");
  } else if (hours >= 5) {
    barriers += 0.04;
  }

  const opportunityContextScore = clamp01(barriers);

  let accessProfile: ContextResult["accessProfile"] = "high_access";
  if (opportunityContextScore >= 0.45) accessProfile = "highly_constrained";
  else if (opportunityContextScore >= 0.25) accessProfile = "constrained";
  else if (opportunityContextScore >= 0.1) accessProfile = "moderate_access";

  // Cap on uplift — never lets context turn weak work into strong work.
  const maxUplift = Math.min(0.22, 0.08 + opportunityContextScore * 0.35);

  // Cohort label (informational only)
  const interest =
    profile.intendedInterestTags?.[0] ?? "interdisciplinary";
  const grade = profile.grade ? `grade ${profile.grade}` : "HS";
  const setting = profile.schoolSetting ?? "unspecified setting";
  const income = profile.incomeBand
    ? profile.incomeBand.replace(/_/g, " ")
    : "income not shared";
  const cohortLabel = `${grade} · ${setting} · ${income} · ${interest}`;

  return { accessProfile, opportunityContextScore, cohortLabel, maxUplift, notes };
}

// ---- Activity scoring --------------------------------------------------

const ACTIVITY_WEIGHTS = {
  impact: 22,
  initiative: 16,
  commitment: 14,
  leadership: 10,
  prestige: 12,
  scope: 8,
  evidence: 8,
  narrative: 5,
  majorFit: 3,
  // sums to 98; remaining 2 reserved as context "uplift flag" per PRD
} as const;

function approxImpact(a: ActivityInput): number {
  // Impact proxy from outcomes text + founder/paid + selectivity-of-level.
  const text = `${a.outcomes} ${a.description}`.toLowerCase();
  let base = 0.3;
  if (/\b(\d{2,}|hundred|thousand|million)\b/.test(text)) base += 0.2;
  if (/(published|launched|shipped|raised|founded|organized|won|earned|mentored|taught|served)/.test(text))
    base += 0.15;
  if (a.isFounder) base += 0.1;
  if (a.isFamilyResponsibility) base += 0.15; // caregiving = real impact
  if (a.isPaid) base += 0.08;
  base += LEVEL_SCORE[a.level] * 0.25;
  return clamp01(base);
}

function approxInitiative(a: ActivityInput): number {
  let base = 0.25;
  if (a.isSelfDirected) base += 0.25;
  if (a.isFounder) base += 0.25;
  const text = a.description.toLowerCase();
  if (/(built|designed|created|invented|wrote|coded|prototyped|launched|directed)/.test(text)) base += 0.15;
  if (a.role && /(founder|lead|director|editor-in-chief|president|captain)/i.test(a.role)) base += 0.1;
  return clamp01(base);
}

function approxCommitment(a: ActivityInput): number {
  const years = Math.max(0, a.endGrade - a.startGrade + 1);
  const hours = a.hoursPerWeek * a.weeksPerYear * years;
  // 400h/yr sustained = 1.0; scale gently
  return clamp01(hours / 1200);
}

function approxLeadership(a: ActivityInput): number {
  if (!a.role) return 0.15;
  const r = a.role.toLowerCase();
  if (/(founder|ceo|president|editor-in-chief|director|captain|head)/.test(r)) return 1.0;
  if (/(vice|vp|co-?lead|chair|officer|manager|editor|section lead)/.test(r)) return 0.8;
  if (/(lead|coordinator|organizer|mentor|teacher|tutor)/.test(r)) return 0.65;
  if (/(member|volunteer|participant|intern)/.test(r)) return 0.3;
  return 0.4;
}

function approxPrestige(a: ActivityInput): number {
  let base = LEVEL_SCORE[a.level] * 0.6;
  if (a.isSelective) base += 0.25;
  if (/(regeneron|usaco|amc|aime|isef|scholastic|youngarts|first robotics|deca icdc|princeton|yale|mit|stanford)/i.test(
    `${a.title} ${a.orgName ?? ""}`
  ))
    base += 0.2;
  return clamp01(base);
}

function approxScope(a: ActivityInput): number {
  return LEVEL_SCORE[a.level];
}

function approxEvidence(a: ActivityInput): number {
  const link = (a.links ?? "").trim().length > 0 ? 0.25 : 0;
  return clamp01(a.evidenceQuality / 5 + link);
}

function approxNarrativeFit(a: ActivityInput, profile: UserProfile): number {
  if (!profile.intendedInterestTags?.length) return 0.5;
  if (profile.intendedInterestTags.includes(a.category)) return 0.9;
  // adjacent disciplines get partial credit
  const adj: Record<string, string[]> = {
    computing: ["math", "engineering", "research"],
    engineering: ["computing", "math"],
    math: ["computing", "research"],
    research: ["math", "computing", "engineering", "humanities"],
    writing: ["humanities", "arts"],
    humanities: ["writing", "civic"],
    arts: ["writing", "music"],
    music: ["arts"],
    business: ["civic", "computing"],
    civic: ["service", "humanities", "business"],
    service: ["civic", "humanities"],
    debate: ["humanities", "civic"],
    athletics: [],
    interdisciplinary: [],
  };
  const hits = profile.intendedInterestTags.filter((t) => adj[t]?.includes(a.category)).length;
  return hits > 0 ? 0.65 : 0.35;
}

function approxMajorFit(a: ActivityInput, profile: UserProfile): number {
  if (!profile.intendedMajorTags?.length) return 0.5;
  const text = `${a.title} ${a.description} ${a.category}`.toLowerCase();
  const hit = profile.intendedMajorTags.some((m) => text.includes(m.toLowerCase()));
  return hit ? 0.85 : 0.45;
}

export function scoreActivity(a: ActivityInput, profile: UserProfile, ctx: ContextResult): ScoreBreakdown {
  const dims = {
    impact: approxImpact(a),
    initiative: approxInitiative(a),
    commitment: approxCommitment(a),
    leadership: approxLeadership(a),
    prestige: approxPrestige(a),
    scope: approxScope(a),
    evidence: approxEvidence(a),
    narrative: approxNarrativeFit(a, profile),
    majorFit: approxMajorFit(a, profile),
  };

  let total = 0;
  const breakdown: ScoreBreakdown["dimensions"] = {};
  (Object.keys(ACTIVITY_WEIGHTS) as (keyof typeof ACTIVITY_WEIGHTS)[]).forEach((k) => {
    const w = ACTIVITY_WEIGHTS[k];
    const raw = dims[k as keyof typeof dims];
    const contribution = raw * w;
    total += contribution;
    breakdown[k] = { raw, weight: w, contribution };
  });

  const absolute = clamp100(total);

  // Context uplift — bigger when access barriers are high AND initiative/impact are strong.
  const earnedUplift =
    ctx.opportunityContextScore *
    (0.5 + 0.5 * ((dims.initiative + dims.impact + dims.commitment) / 3));
  const contextUplift = Math.min(ctx.maxUplift, earnedUplift) * 100;

  const adjusted = clamp100(absolute + contextUplift);

  const explanation: string[] = [];
  explanation.push(
    `Activities weight impact (22), initiative (16), commitment (14), leadership (10), prestige (12), scope (8), evidence (8), narrative fit (5), major fit (3).`
  );
  if (a.isFamilyResponsibility)
    explanation.push(
      "Family responsibilities count as a first-class commitment and contribute to Impact and Commitment."
    );
  if (a.isSelfDirected || a.isFounder)
    explanation.push("Self-directed and founder markers boost Initiative and Prestige.");
  explanation.push(
    `Scope is '${a.level}', which maps to a scope score of ${(LEVEL_SCORE[a.level] * 100).toFixed(0)}/100.`
  );
  if (contextUplift > 0)
    explanation.push(
      `Context-adjusted uplift applied: +${contextUplift.toFixed(1)} (capped at ${(
        ctx.maxUplift * 100
      ).toFixed(0)}).`
    );

  const suggestions: string[] = [];
  if (dims.evidence < 0.5)
    suggestions.push("Add concrete evidence: a link, portfolio, photo, or verifiable outcome.");
  if (dims.impact < 0.45)
    suggestions.push("Rewrite outcomes with numbers (people served, output shipped, results delivered).");
  if (dims.leadership < 0.5 && !a.isFamilyResponsibility)
    suggestions.push("Take on a defined role next term — even a small-team lead title shifts leadership signal.");
  if (dims.scope < 0.55)
    suggestions.push("Consider scaling to a regional level — same work, wider audience.");
  if (suggestions.length === 0) suggestions.push("This item is already a strong anchor. Deepen evidence and outcomes.");

  return {
    score: adjusted,
    absolute,
    adjusted,
    contextUplift,
    dimensions: breakdown,
    tier: tierFromScore(adjusted),
    explanation,
    suggestions,
  };
}

// ---- Award scoring -----------------------------------------------------

const AWARD_WEIGHTS = {
  prestige: 28,
  level: 18,
  selectivity: 18,
  placement: 10,
  evidence: 10,
  narrative: 5,
  majorFit: 5,
  rarity: 6,
} as const;

function approxAwardPrestige(a: AwardInput): number {
  let base = LEVEL_SCORE[a.level] * 0.55 + (a.selectivityEstimate / 5) * 0.35;
  if (/(regeneron|isef|usamo|putnam|intel|siemens|scholastic|youngarts|presidential|coca-cola|davidson|rhodes)/i.test(
    a.title
  ))
    base += 0.2;
  return clamp01(base);
}

export function scoreAward(a: AwardInput, profile: UserProfile, ctx: ContextResult): ScoreBreakdown {
  const dims = {
    prestige: approxAwardPrestige(a),
    level: LEVEL_SCORE[a.level],
    selectivity: a.selectivityEstimate / 5,
    placement: PLACEMENT_SCORE[a.placement],
    evidence: a.evidenceQuality / 5 + ((a.link ?? "").trim() ? 0.2 : 0),
    narrative: profile.intendedInterestTags?.includes(a.category) ? 0.9 : 0.5,
    majorFit: profile.intendedMajorTags?.some((m) => a.title.toLowerCase().includes(m.toLowerCase()))
      ? 0.85
      : 0.45,
    rarity: a.rarity / 5,
  };
  // clamp evidence
  dims.evidence = clamp01(dims.evidence);

  let total = 0;
  const breakdown: ScoreBreakdown["dimensions"] = {};
  (Object.keys(AWARD_WEIGHTS) as (keyof typeof AWARD_WEIGHTS)[]).forEach((k) => {
    const w = AWARD_WEIGHTS[k];
    const raw = dims[k as keyof typeof dims];
    const contribution = raw * w;
    total += contribution;
    breakdown[k] = { raw, weight: w, contribution };
  });

  const absolute = clamp100(total);

  // Award uplift is integrated and more conservative: context cannot invent selectivity
  // but can fairly weight awards earned under access constraints.
  const earnedUplift = ctx.opportunityContextScore * (0.4 + 0.4 * dims.rarity);
  const contextUplift = Math.min(ctx.maxUplift * 0.7, earnedUplift) * 100;
  const adjusted = clamp100(absolute + contextUplift);

  const explanation: string[] = [];
  explanation.push(
    "Awards weight prestige (28), level (18), selectivity (18), rarity (6), placement (10), evidence (10), narrative fit (5), major fit (5)."
  );
  explanation.push(
    `Level is '${a.level}' (${(LEVEL_SCORE[a.level] * 100).toFixed(0)}/100) and placement is '${a.placement.replace(
      /_/g,
      " "
    )}'.`
  );
  if (contextUplift > 0)
    explanation.push(
      `Context-adjusted uplift: +${contextUplift.toFixed(1)} (award uplift is capped tighter than activity uplift by design).`
    );

  const suggestions: string[] = [];
  if (dims.evidence < 0.5) suggestions.push("Add a link to an official results page or certificate image.");
  if (dims.selectivity < 0.4)
    suggestions.push(
      "Consider a more selective adjacent award. Same discipline, larger field — same prep can qualify."
    );
  if (dims.level < 0.6)
    suggestions.push("Target the next level up next cycle (local → regional → state).");
  if (suggestions.length === 0) suggestions.push("Strong award. Pair it with a related activity or publication to compound signal.");

  return {
    score: adjusted,
    absolute,
    adjusted,
    contextUplift,
    dimensions: breakdown,
    tier: tierFromScore(adjusted),
    explanation,
    suggestions,
  };
}

// ---- Profile-level summary --------------------------------------------

export interface ProfileSummary {
  overall: number;
  absolute: number;
  adjusted: number;
  strengths: string[];
  gaps: string[];
  themes: string[];
  topActivity?: { id: string; score: number };
  topAward?: { id: string; score: number };
  cohortPercentileLike: number; // illustrative, NOT admissions metric
  globalPercentileLike: number;
}

export function summarizeProfile(params: {
  profile: UserProfile;
  activityScores: Array<{ input: ActivityInput; score: ScoreBreakdown }>;
  awardScores: Array<{ input: AwardInput; score: ScoreBreakdown }>;
  context: ContextResult;
}): ProfileSummary {
  const { activityScores, awardScores, context } = params;

  const act = activityScores.map((x) => x.score.adjusted);
  const awa = awardScores.map((x) => x.score.adjusted);

  const actMean = act.length ? act.reduce((a, b) => a + b, 0) / act.length : 0;
  const awaMean = awa.length ? awa.reduce((a, b) => a + b, 0) / awa.length : 0;

  // 70% activity weighted, 30% award (awards are fewer by volume)
  const adjusted = clamp100(actMean * 0.7 + awaMean * 0.3);
  const absolute = clamp100(adjusted - context.opportunityContextScore * 10);

  // Illustrative percentile bands — NOT admissions metrics.
  const globalPercentileLike = clamp100(adjusted);
  const cohortPercentileLike = clamp100(
    adjusted + context.opportunityContextScore * 12 // similar-opportunity cohort recognizes access
  );

  const strengths: string[] = [];
  const gaps: string[] = [];
  const themes: string[] = [];

  const byCategory = new Map<string, number>();
  activityScores.forEach(({ input, score }) => {
    byCategory.set(input.category, (byCategory.get(input.category) ?? 0) + score.adjusted);
  });
  const sortedThemes = [...byCategory.entries()].sort((a, b) => b[1] - a[1]);
  themes.push(...sortedThemes.slice(0, 3).map(([k]) => k));

  const hasFounderOrSelfDirected = activityScores.some(
    (x) => x.input.isFounder || x.input.isSelfDirected
  );
  const hasLongCommitment = activityScores.some(
    (x) => x.input.endGrade - x.input.startGrade >= 2 && x.input.hoursPerWeek >= 4
  );
  const hasNationalScope = activityScores.some(
    (x) => x.input.level === "national" || x.input.level === "international"
  ) || awardScores.some((x) => x.input.level === "national" || x.input.level === "international");
  const hasFamilyOrWork = activityScores.some(
    (x) => x.input.isFamilyResponsibility || x.input.isPaid
  );
  const hasEvidence = activityScores.every((x) => x.input.evidenceQuality >= 3);

  if (hasFounderOrSelfDirected) strengths.push("Visible initiative — you founded or self-directed real work.");
  if (hasLongCommitment) strengths.push("Sustained commitment, which reads as depth rather than résumé padding.");
  if (hasNationalScope) strengths.push("Proof point at a recognizable scope.");
  if (hasFamilyOrWork)
    strengths.push("Work and/or family responsibilities — Common App and MIT explicitly count these as real commitments.");
  if (hasEvidence) strengths.push("Evidence quality is consistently documented.");

  if (!hasFounderOrSelfDirected) gaps.push("No self-directed project yet — one small build can shift your initiative signal.");
  if (!hasLongCommitment) gaps.push("Depth is thin. Colleges read one sustained thread better than many shallow ones.");
  if (!hasNationalScope && awardScores.length === 0)
    gaps.push("No external validation yet. A regional competition this year would broaden scope.");
  if (!hasEvidence)
    gaps.push("Evidence is weak on some items. Add links, portfolio pieces, or verifiable outputs.");
  if (activityScores.length < 4 && !hasFamilyOrWork)
    gaps.push("Fewer than four items. Even a small second thread improves coverage.");

  const top = activityScores.length
    ? activityScores.reduce((a, b) => (a.score.adjusted > b.score.adjusted ? a : b))
    : undefined;
  const topA = awardScores.length
    ? awardScores.reduce((a, b) => (a.score.adjusted > b.score.adjusted ? a : b))
    : undefined;

  return {
    overall: adjusted,
    absolute,
    adjusted,
    strengths: strengths.slice(0, 5),
    gaps: gaps.slice(0, 5),
    themes,
    topActivity: top ? { id: top.input.id, score: top.score.adjusted } : undefined,
    topAward: topA ? { id: topA.input.id, score: topA.score.adjusted } : undefined,
    cohortPercentileLike,
    globalPercentileLike,
  };
}
