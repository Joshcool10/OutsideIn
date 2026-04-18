import { CATALOG } from "@/data/catalog";
import { COLLEGES, CollegeProfile } from "@/data/colleges";
import {
  ActivityInput,
  AwardInput,
  CatalogItem,
  SignalDimension,
  UserProfile,
} from "./types";
import { ContextResult } from "./scoring";

// -----------------------------------------------------------------------------
// College "likability" scoring
// -----------------------------------------------------------------------------
//
// IMPORTANT FAIRNESS NOTE
// -----------------------------------------------------------------------------
// This is NOT an admissions predictor. It is a compatibility/alignment signal:
// given what the student does, which colleges appear to value the same things
// that student does most? That is a very different question from "will I get in?".
//
// We never output a probability, never imply outcomes, and always disclose that
// the score is advisory.
// -----------------------------------------------------------------------------

type SignalProfile = Record<SignalDimension, number>;

const ZERO_SIGNALS: SignalProfile = {
  research: 0,
  stem_olympiad: 0,
  cs_building: 0,
  engineering_robotics: 0,
  math_competition: 0,
  writing_publication: 0,
  arts_portfolio: 0,
  music_performance: 0,
  debate_speech: 0,
  humanities_scholarship: 0,
  entrepreneurship: 0,
  service_civic: 0,
  leadership: 0,
  sustained_depth: 0,
  breadth: 0,
  athletics: 0,
  self_direction: 0,
  community_impact: 0,
  prestige_signal: 0,
};

// Map a user's activity/award to a signal profile by matching into the catalog
// when possible, otherwise inferring signals from the input fields.
function signalsFromCatalog(item: CatalogItem): SignalProfile {
  const sig: SignalProfile = { ...ZERO_SIGNALS };
  const weight = 0.2 + (item.rankLevel / 10) * 0.9; // 0.29..1.1
  item.signalDimensions.forEach((d) => {
    sig[d] += weight;
  });
  return sig;
}

function signalsFromActivity(a: ActivityInput): SignalProfile {
  const sig: SignalProfile = { ...ZERO_SIGNALS };

  // Try exact/partial title match against the catalog first.
  const match = CATALOG.find(
    (c) =>
      c.title.toLowerCase() === a.title.toLowerCase() ||
      c.title.toLowerCase().includes(a.title.toLowerCase()) ||
      a.title.toLowerCase().includes(c.title.toLowerCase())
  );
  if (match) return signalsFromCatalog(match);

  // Fallback — infer from fields.
  const levelWeight: Record<ActivityInput["level"], number> = {
    school: 0.25,
    local: 0.35,
    regional: 0.55,
    state: 0.75,
    national: 0.9,
    international: 1.0,
  };
  const base = 0.3 + levelWeight[a.level] * 0.7;

  const byCategory: Partial<Record<typeof a.category, SignalDimension[]>> = {
    research: ["research"],
    math: ["math_competition"],
    computing: ["cs_building"],
    engineering: ["engineering_robotics"],
    debate: ["debate_speech"],
    humanities: ["humanities_scholarship"],
    writing: ["writing_publication"],
    arts: ["arts_portfolio"],
    music: ["music_performance"],
    business: ["entrepreneurship"],
    service: ["service_civic"],
    civic: ["service_civic", "leadership"],
    athletics: ["athletics"],
    interdisciplinary: ["breadth"],
  };
  const primary = byCategory[a.category] ?? [];
  primary.forEach((d) => (sig[d] += base));

  if (a.isSelfDirected || a.isFounder) sig.self_direction += 0.7;
  if (a.isFamilyResponsibility) {
    sig.service_civic += 0.6;
    sig.community_impact += 0.5;
    sig.sustained_depth += 0.5;
  }
  if (a.isPaid) sig.sustained_depth += 0.4;
  if (
    a.role &&
    /(founder|president|director|captain|lead|editor-in-chief|head|chair)/i.test(a.role)
  )
    sig.leadership += 0.7;

  const years = Math.max(0, a.endGrade - a.startGrade + 1);
  if (years >= 3 && a.hoursPerWeek >= 4) sig.sustained_depth += 0.6;
  if (years >= 2 && a.hoursPerWeek >= 3) sig.sustained_depth += 0.3;

  if (a.evidenceQuality >= 4 || (a.links ?? "").trim().length > 0) {
    // tangible evidence -> boost matching output dimension
    primary.forEach((d) => (sig[d] += 0.2));
  }
  if (a.level === "national" || a.level === "international") sig.prestige_signal += 0.5;

  return sig;
}

function signalsFromAward(a: AwardInput): SignalProfile {
  const sig: SignalProfile = { ...ZERO_SIGNALS };
  const match = CATALOG.find(
    (c) =>
      c.title.toLowerCase() === a.title.toLowerCase() ||
      c.title.toLowerCase().includes(a.title.toLowerCase()) ||
      a.title.toLowerCase().includes(c.title.toLowerCase())
  );
  if (match) {
    const fromCatalog = signalsFromCatalog(match);
    // Awards also imply prestige signal.
    fromCatalog.prestige_signal += 0.4;
    return fromCatalog;
  }

  const levelWeight: Record<AwardInput["level"], number> = {
    school: 0.2,
    local: 0.3,
    regional: 0.5,
    state: 0.7,
    national: 0.9,
    international: 1.0,
  };
  const base = 0.3 + levelWeight[a.level] * 0.7;
  const byCategory: Partial<Record<typeof a.category, SignalDimension[]>> = {
    research: ["research"],
    math: ["math_competition"],
    computing: ["cs_building"],
    engineering: ["engineering_robotics"],
    debate: ["debate_speech"],
    humanities: ["humanities_scholarship"],
    writing: ["writing_publication"],
    arts: ["arts_portfolio"],
    music: ["music_performance"],
    business: ["entrepreneurship"],
    service: ["service_civic"],
    civic: ["service_civic"],
    athletics: ["athletics"],
    interdisciplinary: ["breadth"],
  };
  (byCategory[a.category] ?? []).forEach((d) => (sig[d] += base));
  sig.prestige_signal += base * 0.7;
  if (a.level === "national" || a.level === "international")
    sig.prestige_signal += 0.4;
  return sig;
}

export interface UserSignalProfile {
  signals: SignalProfile;
  topDimensions: { dim: SignalDimension; value: number }[];
  coherence: number; // 0..1 where 1 = single narrow focus; 0 = extremely broad
  peakPrestige: number; // 0..1 (top item signal)
}

export function buildUserSignals(
  activities: ActivityInput[],
  awards: AwardInput[]
): UserSignalProfile {
  const total: SignalProfile = { ...ZERO_SIGNALS };
  activities.forEach((a) => {
    const s = signalsFromActivity(a);
    (Object.keys(total) as SignalDimension[]).forEach((k) => (total[k] += s[k]));
  });
  awards.forEach((a) => {
    const s = signalsFromAward(a);
    (Object.keys(total) as SignalDimension[]).forEach((k) => (total[k] += s[k]));
  });

  // Normalize to 0..1 via sqrt scaling so a single huge item doesn't crush everything.
  const normalized: SignalProfile = { ...ZERO_SIGNALS };
  (Object.keys(total) as SignalDimension[]).forEach((k) => {
    normalized[k] = Math.min(1, Math.sqrt(total[k]) / 2.5);
  });

  const topDimensions = (Object.entries(normalized) as [SignalDimension, number][])
    .sort((a, b) => b[1] - a[1])
    .map(([dim, value]) => ({ dim, value }));

  // Coherence = inverse of entropy of top dimensions
  const nonZero = topDimensions.filter((x) => x.value > 0.05);
  const sum = nonZero.reduce((a, b) => a + b.value, 0) || 1;
  const distribution = nonZero.map((x) => x.value / sum);
  const entropy =
    -distribution.reduce((a, p) => a + (p > 0 ? p * Math.log2(p) : 0), 0);
  const maxEntropy = Math.log2(Math.max(2, nonZero.length));
  const coherence = maxEntropy > 0 ? 1 - entropy / maxEntropy : 1;

  const peakPrestige = Math.min(
    1,
    Math.max(normalized.prestige_signal, topDimensions[0]?.value ?? 0)
  );

  return { signals: normalized, topDimensions, coherence, peakPrestige };
}

// -----------------------------------------------------------------------------
// College matching
// -----------------------------------------------------------------------------

export interface CollegeFit {
  college: CollegeProfile;
  score: number; // 0..100 "likability"
  alignmentScore: number; // how well user's strengths match what school weights
  contextBoost: number; // extra for context-friendly schools if user is constrained
  reasons: string[]; // things the school loves that you have
  gaps: string[]; // things the school loves that you lack
  dimensionFits: { dim: SignalDimension; userValue: number; collegeWeight: number; product: number }[];
  majorMatch: number; // 0..1 share of intended majors that match strongMajors
  narrativeMatchLabel?: string;
  band: "strong" | "good" | "moderate" | "low";
}

export function scoreCollege(
  profile: UserProfile,
  user: UserSignalProfile,
  ctx: ContextResult,
  college: CollegeProfile
): CollegeFit {
  // Alignment: dot product between normalized user signals and college weights,
  // divided by max possible college weighting (so the score is comparable).
  let dot = 0;
  let maxDot = 0;
  const weights = college.weights as Record<SignalDimension, number | undefined>;
  const fits: CollegeFit["dimensionFits"] = [];
  (Object.keys(user.signals) as SignalDimension[]).forEach((d) => {
    const w = weights[d] ?? 0;
    const u = user.signals[d];
    const product = u * w;
    dot += product;
    maxDot += w;
    if (w > 0.6 || u > 0.3)
      fits.push({ dim: d, userValue: u, collegeWeight: w, product });
  });
  const alignment = maxDot > 0 ? dot / maxDot : 0; // 0..1

  // Narrative affinity
  let narrativeScore = 0;
  let narrativeCount = 0;
  profile.narrativeTags?.forEach((n) => {
    const v = college.narrativeAffinities[n] ?? 0;
    if (v > 0) {
      narrativeScore += v;
      narrativeCount += 1;
    }
  });
  const narrativeAvg = narrativeCount > 0 ? narrativeScore / narrativeCount : 0.5;

  // Prestige alignment — schools that need elite prestige signal penalize otherwise.
  const prestigeGap = Math.max(
    0,
    college.prestigeSensitivity - 0.4 - user.peakPrestige
  );
  const prestigePenalty = prestigeGap * 15; // up to ~12 pts off for elite-sensitive schools

  // Coherence bonus — schools that love depth reward coherent profiles more.
  const coherenceBonus = user.coherence * college.coherenceBonus * 8;

  // Context boost — context-friendly schools give a modest extra lift to
  // students whose access profile indicates real constraints. This never
  // INVENTS strength; it only makes the compatibility read less harsh.
  const contextBoost =
    ctx.opportunityContextScore * college.contextFriendliness * 8;

  // Major fit
  const majors = (profile.intendedMajorTags ?? []).map((m) => m.toLowerCase().trim());
  let majorMatch = 0;
  if (majors.length > 0) {
    const hits = majors.filter((m) =>
      college.strongMajors.some((s) => s.includes(m) || m.includes(s))
    ).length;
    majorMatch = hits / majors.length;
  } else {
    majorMatch = 0.5;
  }
  const majorBonus = majorMatch * 8;

  const raw = alignment * 70 + narrativeAvg * 10 + coherenceBonus + contextBoost + majorBonus - prestigePenalty;
  const score = Math.max(0, Math.min(100, raw));

  // Sorted per-school dimension fits (top contributions)
  const topFits = fits.sort((a, b) => b.product - a.product);

  const reasons: string[] = [];
  topFits.slice(0, 3).forEach((f) => {
    if (f.userValue > 0.25 && f.collegeWeight > 0.7) {
      reasons.push(
        `They weight ${labelFor(f.dim)} heavily, and you show it (user ${(f.userValue * 100).toFixed(
          0
        )}/100, weight ${f.collegeWeight.toFixed(2)}).`
      );
    }
  });
  if (majorMatch >= 0.5)
    reasons.push(`Your intended majors overlap their strong programs.`);
  if (narrativeAvg > 0.7)
    reasons.push(`Your narrative tags (${profile.narrativeTags?.join(", ")}) resonate with the culture.`);
  if (contextBoost > 2)
    reasons.push(
      `They explicitly read applicants in context, which is favorable for your access profile.`
    );

  const gaps: string[] = [];
  // Find dimensions the college weights highly but the user lacks
  (Object.keys(weights) as SignalDimension[])
    .filter((d) => (weights[d] ?? 0) >= 0.85)
    .sort((a, b) => (weights[b] ?? 0) - (weights[a] ?? 0))
    .forEach((d) => {
      if ((user.signals[d] ?? 0) < 0.25 && gaps.length < 3) {
        gaps.push(`They weight ${labelFor(d)} strongly — you don't show much yet.`);
      }
    });
  if (prestigePenalty > 4)
    gaps.push(
      "They tend to weight national-caliber prestige signal, and your peak item is below that bar."
    );

  let band: CollegeFit["band"] = "low";
  if (score >= 72) band = "strong";
  else if (score >= 60) band = "good";
  else if (score >= 45) band = "moderate";

  return {
    college,
    score,
    alignmentScore: alignment * 100,
    contextBoost,
    reasons,
    gaps,
    dimensionFits: topFits,
    majorMatch,
    narrativeMatchLabel:
      narrativeAvg > 0.75 ? "Strong narrative fit" : narrativeAvg > 0.5 ? "Moderate narrative fit" : "Weaker narrative fit",
    band,
  };
}

export function rankColleges(
  profile: UserProfile,
  activities: ActivityInput[],
  awards: AwardInput[],
  ctx: ContextResult
): { user: UserSignalProfile; fits: CollegeFit[] } {
  const user = buildUserSignals(activities, awards);
  const fits = COLLEGES.map((c) => scoreCollege(profile, user, ctx, c)).sort(
    (a, b) => b.score - a.score
  );
  return { user, fits };
}

function labelFor(dim: SignalDimension): string {
  const m: Record<SignalDimension, string> = {
    research: "research",
    stem_olympiad: "STEM olympiads",
    cs_building: "building in CS",
    engineering_robotics: "engineering/robotics",
    math_competition: "math competitions",
    writing_publication: "writing/publication",
    arts_portfolio: "visual arts",
    music_performance: "music",
    debate_speech: "debate/speech",
    humanities_scholarship: "humanities scholarship",
    entrepreneurship: "entrepreneurship",
    service_civic: "service/civic",
    leadership: "leadership",
    sustained_depth: "sustained depth",
    breadth: "breadth",
    athletics: "athletics",
    self_direction: "self-direction",
    community_impact: "community impact",
    prestige_signal: "national prestige signal",
  };
  return m[dim];
}
