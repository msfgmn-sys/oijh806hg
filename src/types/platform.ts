export type Language = "ar" | "en";

export type NavSection =
  | "home"
  | "map"
  | "simulator"
  | "ai"
  | "green"
  | "infrastructure"
  | "agriculture"
  | "services"
  | "reports";

export interface LocalizedText {
  ar: string;
  en: string;
}

export type RegionId =
  | "canal"
  | "delta"
  | "greater_cairo"
  | "north_coast"
  | "upper_egypt"
  | "sinai_redsea"
  | "frontier";

export interface GovernorateMetrics {
  waterEfficiency: number; // 0-100 illustrative index
  cleanEnergy: number; // 0-100
  infrastructure: number; // 0-100
  agriculture: number; // 0-100
  publicServices: number; // 0-100
  economicVitality: number; // 0-100
}

export interface Governorate {
  id: string;
  name: LocalizedText;
  region: RegionId;
  regionLabel: LocalizedText;
  lat: number;
  lng: number;
  isPilot?: boolean;
  areaKm2Approx: number;
  populationThousandsEst: number; // illustrative estimate
  summary: LocalizedText;
  keyResources: LocalizedText[];
  keyChallenges: LocalizedText[];
  prioritySectors: string[];
  metrics: GovernorateMetrics;
  dataTag: "illustrative" | "reference_estimate";
}

export interface IsmailiaDistrict {
  id: string;
  name: LocalizedText;
  lat: number;
  lng: number;
  populationThousandsEst: number;
  schoolsCountEst: number;
  clinicsCountEst: number;
  avgTravelTimeMin: number; // illustrative commute to nearest primary care / secondary school
  waterCoveragePct: number;
  agriSharePct: number;
}

export interface Sector {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  color: string;
  metricKey: keyof GovernorateMetrics;
}

export interface Problem {
  id: string;
  sectorId: string;
  governorateScope: "all" | "canal" | string[];
  title: LocalizedText;
  description: LocalizedText;
  severity: number; // 1-10
  baselineGapPct: number; // % gap relative to 2035 target
}

export interface Solution {
  id: string;
  sectorId: string;
  problemIds: string[];
  title: LocalizedText;
  description: LocalizedText;
  baseCostMEgp: number; // illustrative baseline cost for a pilot deployment (Million EGP)
  maxImpactPoints: number; // max index point gain (0-45) at full adoption
  waterSavedPct: number;
  emissionsCutPct: number;
  jobsEstimateBase: number;
  envWeight: number; // 0-1
  econWeight: number; // 0-1
  socWeight: number; // 0-1
  implementationLagYears: number;
  assumptions: LocalizedText;
}

export interface DataSourceRecord {
  id: string;
  dataset: LocalizedText;
  sourceName: LocalizedText;
  dateLabel: string;
  confidence: "illustrative" | "reference_estimate" | "model_assumption";
  notes: LocalizedText;
}

export interface SimulationInput {
  governorateId: string;
  sectorId: string;
  problemId: string;
  solutionIds: string[];
  investmentLevelPct: number; // 20..200
  durationYears: number; // 2..10
}

export interface YearlyPoint {
  year: number;
  baseline: number;
  projected: number;
  cumulativeCost: number;
  emissionsIndex: number;
  waterDemandIndex: number;
}

export interface SimulationResult {
  input: SimulationInput;
  governorateName: LocalizedText;
  sectorName: LocalizedText;
  problemName: LocalizedText;
  solutionNames: LocalizedText[];
  baselineScore: number;
  projectedScore: number;
  deltaPoints: number;
  improvementPct: number;
  estimatedCostMEgp: number;
  estimatedPaybackYears: number;
  waterSavedPct: number;
  emissionsCutPct: number;
  estimatedJobs: number;
  environmentalImpact: number; // 0-100
  economicImpact: number; // 0-100
  socialImpact: number; // 0-100
  costEfficiencyRatio: number; // points gained per 100M EGP
  trajectory: YearlyPoint[];
  assumptionsNote: LocalizedText;
}

export interface SavedScenario {
  id: string;
  label: string;
  createdAt: string;
  input: SimulationInput;
  result: SimulationResult;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system_notice";
  text: string;
  mode?: "live_gemini" | "demo_local";
  timestamp: string;
}

export interface CorridorNode {
  id: string;
  name: LocalizedText;
  lat: number;
  lng: number;
  type: "port" | "logistics" | "industrial" | "city" | "rail_hub";
}
