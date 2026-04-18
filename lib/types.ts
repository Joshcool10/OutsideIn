export type Grade = 8 | 9 | 10 | 11 | 12;

export type SchoolType = "public" | "charter" | "magnet" | "private" | "parochial" | "homeschool" | "online" | "other";
export type SchoolSetting = "urban" | "suburban" | "town" | "rural";

export type IncomeBand =
  | "prefer_not_to_say"
  | "under_35k"
  | "35k_75k"
  | "75k_125k"
  | "125k_200k"
  | "over_200k";

export type SelectivityBand = "most" | "highly" | "selective" | "moderate" | "open";

export type Discipline =
  | "research"
  | "math"
  | "computing"
  | "engineering"
  | "debate"
  | "humanities"
  | "writing"
  | "arts"
  | "music"
  | "business"
  | "service"
  | "athletics"
  | "civic"
  | "interdisciplinary";

export type NarrativeTag =
  | "builder"
  | "storyteller"
  | "organizer"
  | "researcher"
  | "artist"
  | "entrepreneur"
  | "community"
  | "analyst"
  | "caregiver"
  | "worker"
  | "self_taught"
  | "athlete";

export interface UserProfile {
  id: string;
  createdAt: string;
  graduationYear?: number;
  grade?: Grade;
  zipCode?: string;
  schoolType?: SchoolType;
  schoolSetting?: SchoolSetting;
  incomeBand?: IncomeBand;
  firstGen?: boolean;
  weeklyWorkHours?: number;
  weeklyCaregivingHours?: number;
  intendedInterestTags: Discipline[];
  intendedMajorTags: string[];
  narrativeTags: NarrativeTag[];
  targetSelectivity?: SelectivityBand;
  budgetSensitivity?: 1 | 2 | 3 | 4 | 5;
  travelRadiusMiles?: number;
  prefersVirtual?: boolean;
  prefersPaid?: boolean;
  prefersLowCost?: boolean;
  onboarded?: boolean;
}

export interface ActivityInput {
  id: string;
  title: string;
  category: Discipline;
  orgName?: string;
  isSelfDirected: boolean;
  isPaid: boolean;
  isFamilyResponsibility: boolean;
  isFounder: boolean;
  isSelective: boolean;
  startGrade: Grade;
  endGrade: Grade;
  hoursPerWeek: number;
  weeksPerYear: number;
  role: string;
  description: string;
  outcomes: string;
  links?: string;
  evidenceQuality: 1 | 2 | 3 | 4 | 5;
  level: "school" | "local" | "regional" | "state" | "national" | "international";
}

export interface AwardInput {
  id: string;
  title: string;
  category: Discipline;
  level: "school" | "local" | "regional" | "state" | "national" | "international";
  placement: "participation" | "honorable_mention" | "finalist" | "third" | "second" | "first" | "grand";
  year: number;
  relatedActivityId?: string;
  selectivityEstimate: 1 | 2 | 3 | 4 | 5; // 5 = most selective
  rarity: 1 | 2 | 3 | 4 | 5;
  evidenceQuality: 1 | 2 | 3 | 4 | 5;
  link?: string;
}

export type Tier = "D" | "C" | "B" | "A" | "S" | "S+" | "S++";

export interface ScoreBreakdown {
  score: number; // 0..100
  absolute: number;
  adjusted: number;
  contextUplift: number;
  dimensions: Record<string, { raw: number; weight: number; contribution: number; note?: string }>;
  tier: Tier;
  explanation: string[];
  suggestions: string[];
}

export type SignalDimension =
  | "research"
  | "stem_olympiad"
  | "cs_building"
  | "engineering_robotics"
  | "math_competition"
  | "writing_publication"
  | "arts_portfolio"
  | "music_performance"
  | "debate_speech"
  | "humanities_scholarship"
  | "entrepreneurship"
  | "service_civic"
  | "leadership"
  | "sustained_depth"
  | "breadth"
  | "athletics"
  | "self_direction"
  | "community_impact"
  | "prestige_signal";

export interface CatalogItem {
  id: string;
  title: string;
  category: Discipline;
  type: "activity" | "award" | "both";
  absoluteTier: Tier;
  rankLevel: number; // 1 (filler) ... 10 (world-class)
  selectivityScore: 1 | 2 | 3 | 4 | 5;
  costBarrierScore: 1 | 2 | 3 | 4 | 5;
  accessibilityScore: 1 | 2 | 3 | 4 | 5;
  majorFitTags: string[];
  narrativeFitTags: NarrativeTag[];
  signalDimensions: SignalDimension[];
  nextStepPaths?: string[];
  sourceNotes?: string;
  officialUrl?: string;
  hostOrganization: string;
  summary: string;
}

export type OpportunityStatus = "open" | "closing_soon" | "rolling" | "waitlist" | "closed" | "unknown";

export interface Opportunity {
  id: string;
  title: string;
  category: Discipline;
  discipline: string;
  format: "residential" | "commuter" | "virtual" | "hybrid" | "internship" | "competition" | "award";
  hostName: string;
  status: OpportunityStatus;
  deadline?: string; // ISO date
  rolling: boolean;
  location?: string;
  virtualFlag: boolean;
  paidFlag: boolean;
  costBand: "free" | "low" | "moderate" | "high" | "aid_available";
  aidAvailable: boolean;
  applicationUrl: string;
  officialSourceUrl: string;
  contactEmail?: string;
  contactPhone?: string;
  contactPageUrl?: string;
  summary: string;
  selectivityEstimate: 1 | 2 | 3 | 4 | 5;
  tags: string[];
  majorFitTags: string[];
  narrativeFitTags: NarrativeTag[];
  minGrade: Grade;
  maxGrade: Grade;
  capacityNote?: string;
  lastVerifiedAt: string;
}

export type PlannerStage =
  | "interested"
  | "applying"
  | "submitted"
  | "waiting"
  | "accepted"
  | "rejected"
  | "withdrawn";

export interface PlannerEntry {
  id: string;
  opportunityId?: string;
  title: string;
  stage: PlannerStage;
  deadline?: string;
  notes?: string;
  createdAt: string;
}
