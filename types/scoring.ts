export type ScoreBand = "healthy" | "neutral" | "weak" | "fragile";
export type TrendLabel = "improving" | "stable" | "deteriorating";
export type RuleType = "range" | "enum";

export interface ScoreBandConfig {
  label: ScoreBand;
  min: number;
  max: number;
  color: string;
}

export interface TrendRulesConfig {
  improving: { delta_gte: number };
  stable: { delta_gte: number; delta_lte: number };
  deteriorating: { delta_lte: number };
}

export interface ScoringScaleConfig {
  min: number;
  max: number;
  bands: ScoreBandConfig[];
  trend_rules: TrendRulesConfig;
}

export interface OverallWarningAdjustment {
  id: string;
  condition: string;
  score_delta: number;
  reason: string;
}

export interface OverallScoreConfig {
  weights: Record<string, number>;
  warning_adjustments: OverallWarningAdjustment[];
}

export interface IndicatorDefinition {
  id: string;
  label: string;
  source: string;
  role: "primary" | "secondary" | "primary_warning";
}

export interface RangeCase {
  gte?: number;
  gt?: number;
  lte?: number;
  lt?: number;
  score_delta: number;
  reason: string;
  unit?: string;
}

export interface EnumCase {
  value: string;
  score_delta: number;
  reason: string;
}

export interface RangeRule {
  id: string;
  indicator_id: string;
  type: "range";
  ranges: RangeCase[];
  unit?: string;
}

export interface EnumRule {
  id: string;
  indicator_id: string;
  type: "enum";
  cases: EnumCase[];
}

export type DimensionRule = RangeRule | EnumRule;

export interface OverlayRule {
  id: string;
  condition: string;
  score_delta: number;
  reason: string;
}

export interface DimensionConfig {
  id: string;
  label: string;
  base_score: number;
  goal: string;
  indicators: IndicatorDefinition[];
  rules: DimensionRule[];
  overlays: OverlayRule[];
}

export interface AlertRule {
  id: string;
  label: string;
  priority: 1 | 2 | 3;
  condition: string;
}

export interface ImplementationNotes {
  score_clamp: { min: number; max: number };
  max_alerts_on_homepage: number;
  recommended_output_fields_per_dimension: string[];
  mvp_guidance: string[];
}

export interface MacroHealthScoringConfig {
  version: string;
  name: string;
  scoring_scale: ScoringScaleConfig;
  overall_score: OverallScoreConfig;
  dimensions: DimensionConfig[];
  alerts: AlertRule[];
  implementation_notes: ImplementationNotes;
}
