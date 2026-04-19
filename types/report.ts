import type { ScoreBand, TrendLabel } from "@/types/scoring";

export type ReportMode = "sample" | "live";
export type DiagnosticSeverity = "info" | "warning" | "error";
export type FreshnessStatus = "fresh" | "lagging" | "stale";
export type ReportConfidence = "high" | "medium" | "low";
export type TemporalAlignmentStatus = "aligned" | "mixed" | "divergent" | "not_applicable";
export type ReleaseStatus = "fresh" | "expected_lag" | "delayed" | "stale";
export type OverallInterpretationMode = "balanced" | "uneven" | "weakest_link_dominant" | "low_confidence_neutral";

export interface InflationInput {
  core_cpi_yoy: number;
  core_cpi_trend_3m: "falling" | "flat" | "rising";
  core_pce_yoy: number;
  core_cpi_core_pce_alignment: "both_hot" | "both_cooling" | "mixed";
}

export interface LaborInput {
  unemployment_gap_vs_12m_avg: number;
  claims_4w_vs_12w: number;
  lfpr_gap_vs_6m_avg: number;
  wage_yoy: number;
  sahm_rule: number;
}

export interface GrowthInput {
  real_pce_3m_change: number;
  housing_starts_3m_change: number;
  building_permits_3m_change: number;
}

export interface FinancialConditionsInput {
  fedfunds_rate: number;
  stlfsi4_current: number;
  stlfsi4_4w_change: number;
}

export interface HousingInput {
  mortgage30_rate: number;
  housing_starts_3m_change: number;
  building_permits_3m_change: number;
  fhfa_hpi_yoy: number;
}

export interface MacroHealthInput {
  inflation: InflationInput;
  labor: LaborInput;
  growth: GrowthInput;
  financial_conditions: FinancialConditionsInput;
  housing: HousingInput;
}

export interface TriggeredRuleResult {
  id: string;
  indicator_id?: string;
  score_delta: number;
  reason: string;
  matched_value?: string | number;
  kind: "rule" | "overlay" | "overall_adjustment";
}

export interface DimensionScoreResult {
  id: string;
  label: string;
  goal: string;
  base_score: number;
  input_snapshot: Record<string, number | string>;
  triggered_rules: TriggeredRuleResult[];
  overlay_adjustments: TriggeredRuleResult[];
  raw_score: number;
  final_score: number;
  band: ScoreBand;
  trend_vs_previous: TrendLabel;
  freshness_status?: FreshnessStatus;
  key_series?: SeriesFreshness[];
  confidence_note?: string;
  data_quality_note?: string;
  as_of_date?: string | null;
}

export interface AlertResult {
  id: string;
  label: string;
  priority: number;
  category?: "scoring" | "dimension" | "freshness";
  dimension_id?: string;
  message?: string;
}

export interface MacroHealthOutput {
  version: string;
  dimension_scores: Record<string, DimensionScoreResult>;
  overall: {
    weighted_score_before_adjustments: number;
    overall_adjustments: TriggeredRuleResult[];
    final_score: number;
    band: ScoreBand;
    trend_vs_previous: TrendLabel;
    overall_risk_flags?: Array<{
      id: string;
      label: string;
      message: string;
      severity: DiagnosticSeverity;
    }>;
    weakest_dimension_note?: string;
  };
  alerts: AlertResult[];
}

export interface Observation {
  date: string;
  value: number;
}

export interface SeriesCatalogItem {
  id: string;
  label: string;
  source: string;
  frequency: "daily" | "weekly" | "monthly" | "quarterly";
  units: string;
}

export interface RawSeriesMetadata {
  label: string;
  last_date: string;
  observation_date?: string;
  source: string;
  frequency: SeriesCatalogItem["frequency"];
  source_last_updated?: string | null;
  metadata_aware?: boolean;
  expected_release_lag_days?: number | null;
}

export interface SeriesFreshness {
  series_id: string;
  label: string;
  frequency: SeriesCatalogItem["frequency"];
  source: string;
  last_date: string;
  age_days: number;
  status: FreshnessStatus;
  observation_date: string;
  observation_age_days: number;
  source_last_updated: string | null;
  source_update_age_days: number | null;
  expected_release_lag_days: number | null;
  release_status: ReleaseStatus;
  metadata_aware: boolean;
  reason: string;
}

export interface ReportWarning {
  code: string;
  severity: DiagnosticSeverity;
  title: string;
  message: string;
}

export interface LiveInputBuildResult {
  as_of: Record<string, string>;
  inputs: MacroHealthInput;
  derivation_notes: string[];
  raw_series_metadata: Record<string, RawSeriesMetadata>;
}

export interface ReportRequestMetadata {
  mode: ReportMode;
  generated_at: string;
}

export interface ReportDiagnostics {
  stages_completed: Array<"fetch" | "metrics" | "scoring" | "summary">;
  freshness: {
    overall_status: FreshnessStatus;
    series: SeriesFreshness[];
  };
  temporal_alignment: {
    earliest_as_of: string | null;
    latest_as_of: string | null;
    span_days: number | null;
    status: TemporalAlignmentStatus;
  };
  warnings: ReportWarning[];
}

export interface MacroHealthReportPayload {
  schema_version: string;
  generated_at: string;
  report_name: string;
  data_mode: ReportMode;
  request: ReportRequestMetadata;
  report_confidence: ReportConfidence;
  confidence_note: string;
  overall_interpretation_mode: OverallInterpretationMode;
  as_of: Record<string, string> | null;
  inputs: MacroHealthInput;
  report: MacroHealthOutput;
  summary: {
    headline: string;
    strongest_dimension: string;
    weakest_dimension: string;
    reader_takeaway: string;
    top_alerts: string[];
  };
  derivation_notes: string[];
  raw_series_metadata: Record<string, RawSeriesMetadata>;
  data_sources: {
    primary_fetch_layer: string;
    reserved_api_keys: string[];
    notes: string[];
  };
  diagnostics: ReportDiagnostics;
}

export interface ReportApiSuccessResponse {
  ok: true;
  payload: MacroHealthReportPayload;
}

export interface ReportApiErrorResponse {
  ok: false;
  error: {
    code: string;
    stage: "request" | "fetch" | "metrics" | "scoring" | "summary" | "unknown";
    message: string;
    hint?: string;
    details?: Record<string, unknown>;
  };
}
