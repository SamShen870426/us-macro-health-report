import { SERIES_CATALOG } from "@/lib/config/series-catalog";
import type {
  AlertResult,
  DiagnosticSeverity,
  DimensionScoreResult,
  FreshnessStatus,
  MacroHealthOutput,
  ReportConfidence,
  ReportWarning,
  SeriesFreshness
} from "@/types/report";

const DIMENSION_KEY_SERIES: Record<string, string[]> = {
  inflation: [SERIES_CATALOG.coreCpi.id, SERIES_CATALOG.corePce.id],
  labor: [SERIES_CATALOG.unemploymentRate.id, SERIES_CATALOG.initialClaims.id, SERIES_CATALOG.sahmRule.id],
  growth: [SERIES_CATALOG.realPce.id, SERIES_CATALOG.housingStarts.id, SERIES_CATALOG.buildingPermits.id],
  financial_conditions: [SERIES_CATALOG.fedFundsRate.id, SERIES_CATALOG.stlfsi4.id],
  housing: [SERIES_CATALOG.mortgage30.id, SERIES_CATALOG.housingStarts.id, SERIES_CATALOG.buildingPermits.id, SERIES_CATALOG.fhfaUsHpi.id]
};

const DIMENSION_KEY_SERIES_LABELS: Record<string, string[]> = {
  inflation: ["Core CPI", "Core PCE"],
  labor: ["Unemployment Rate", "Initial Claims", "Sahm Rule"],
  growth: ["Real PCE", "Housing Starts", "Building Permits"],
  financial_conditions: ["Effective Federal Funds Rate", "STLFSI4"],
  housing: ["30Y Mortgage Rate", "Housing Starts", "Building Permits", "FHFA HPI"]
};

function statusRank(status: FreshnessStatus): number {
  return {
    fresh: 0,
    lagging: 1,
    stale: 2
  }[status];
}

function worstStatus(statuses: FreshnessStatus[]): FreshnessStatus {
  return statuses.reduce<FreshnessStatus>((worst, current) => {
    return statusRank(current) > statusRank(worst) ? current : worst;
  }, "fresh");
}

function confidenceNote(label: string, status: FreshnessStatus, keySeries: SeriesFreshness[]): string {
  const hasExpectedLag = keySeries.some((series) => series.release_status === "expected_lag");

  if (status === "stale") {
    return `${label} relies on one or more stale key releases, so this score should be treated as lower-confidence.`;
  }

  if (status === "lagging") {
    return `${label} is still usable, but some key releases are lagging and may miss the latest turn in conditions.`;
  }

  if (hasExpectedLag) {
    return `${label} is based on normally lagged releases that still look consistent with the expected publication window.`;
  }

  return `${label} is based on reasonably current key releases.`;
}

function dataQualityNote(label: string, keySeries: SeriesFreshness[]): string | undefined {
  const delayedOrStale = keySeries.filter((series) => series.release_status === "delayed" || series.release_status === "stale");
  if (delayedOrStale.length) {
    const note = delayedOrStale
      .map((series) => `${series.label} (${series.release_status}, obs ${series.observation_date}, updated ${series.source_last_updated ?? "unknown"})`)
      .join("; ");

    return `${label} data quality caveat: ${note}.`;
  }

  const expectedLagSeries = keySeries.filter((series) => series.release_status === "expected_lag");
  if (!expectedLagSeries.length) {
    return undefined;
  }

  const note = expectedLagSeries
    .map((series) => `${series.label} (within expected release window, obs ${series.observation_date}, updated ${series.source_last_updated ?? "unknown"})`)
    .join("; ");

  return `${label} release timing note: ${note}.`;
}

export function enrichDimensionsWithFreshness(options: {
  dimensionScores: Record<string, DimensionScoreResult>;
  asOf: Record<string, string> | null;
  freshnessSeries: SeriesFreshness[];
}) {
  const freshnessBySeriesId = Object.fromEntries(options.freshnessSeries.map((series) => [series.series_id, series] as const));

  return Object.fromEntries(
    Object.entries(options.dimensionScores).map(([dimensionId, score]) => {
      const keySeriesIds = DIMENSION_KEY_SERIES[dimensionId] ?? [];
      const keySeries = keySeriesIds
        .map((seriesId) => freshnessBySeriesId[seriesId])
        .filter((series): series is SeriesFreshness => Boolean(series));

      const status = keySeries.length ? worstStatus(keySeries.map((series) => series.status)) : "fresh";

      return [
        dimensionId,
        {
          ...score,
          freshness_status: status,
          key_series: keySeries,
          confidence_note: confidenceNote(score.label, status, keySeries),
          data_quality_note: dataQualityNote(score.label, keySeries),
          as_of_date: options.asOf?.[dimensionId] ?? null
        }
      ] as const;
    })
  );
}

export function computeReportConfidence(options: {
  dimensionScores: Record<string, DimensionScoreResult>;
  temporalAlignmentStatus: "aligned" | "mixed" | "divergent" | "not_applicable";
}) {
  const dimensionList = Object.values(options.dimensionScores);
  const staleDimensions = dimensionList.filter((dimension) => dimension.freshness_status === "stale");
  const laggingDimensions = dimensionList.filter((dimension) => dimension.freshness_status === "lagging");

  let confidence: ReportConfidence = "high";
  if (staleDimensions.length >= 2) {
    confidence = "low";
  } else if (staleDimensions.length >= 1) {
    confidence = "medium";
  }

  if (options.temporalAlignmentStatus === "divergent") {
    confidence = confidence === "high" ? "medium" : "low";
  } else if (options.temporalAlignmentStatus === "mixed" && confidence === "high") {
    confidence = "medium";
  }

  const note =
    confidence === "low"
      ? "Report confidence is low because multiple key dimensions rely on stale releases or materially misaligned report dates."
      : confidence === "medium"
        ? "Report confidence is medium because at least one key dimension appears delayed or stale, or the report blends releases from different periods."
        : laggingDimensions.length
          ? "Report confidence is high, but a few key series appear delayed and may slightly understate recent changes."
          : "Report confidence is high because the key dimensions are based on reasonably current releases.";

  return {
    report_confidence: confidence,
    confidence_note: note
  };
}

function weakestDimensionNote(dimensionScores: Record<string, DimensionScoreResult>) {
  const sorted = Object.values(dimensionScores).sort((left, right) => left.final_score - right.final_score);
  const weakest = sorted[0];
  const strongest = [...sorted].reverse()[0];

  if (!weakest || !strongest) {
    return undefined;
  }

  let note = `Overall score is partly supported by stronger areas such as ${strongest.label}, but ${weakest.label} is the weakest link at ${weakest.final_score}.`;
  if (weakest.freshness_status && weakest.freshness_status !== "fresh") {
    note += ` The ${weakest.label} read is also ${weakest.freshness_status}, so the weakness may be understated or delayed.`;
  }

  return note;
}

export function buildOverallRiskFlags(options: {
  overallScore: number;
  dimensionScores: Record<string, DimensionScoreResult>;
  reportConfidence: ReportConfidence;
}) {
  const flags: Array<{ id: string; label: string; message: string; severity: DiagnosticSeverity }> = [];
  const dimensionList = Object.values(options.dimensionScores);
  const weakest = [...dimensionList].sort((left, right) => left.final_score - right.final_score)[0];

  if (weakest && weakest.final_score < 60) {
    flags.push({
      id: `weakest_dimension_${weakest.id}`,
      label: `${weakest.label} is the weakest dimension`,
      message: `${weakest.label} scores ${weakest.final_score}, which is materially weaker than the aggregate headline and may deserve more weight in interpretation.`,
      severity: weakest.final_score < 45 ? "warning" : "info"
    });
  }

  if (options.reportConfidence !== "high") {
    flags.push({
      id: "report_confidence_not_high",
      label: "Report confidence is constrained by data freshness",
      message:
        options.reportConfidence === "low"
          ? "Multiple key dimensions depend on stale releases, so the aggregate score may understate current risk."
          : "At least one key dimension depends on stale or misaligned releases, so treat the aggregate score with some caution.",
      severity: options.reportConfidence === "low" ? "warning" : "info"
    });
  }

  if (options.overallScore >= 70 && dimensionList.some((dimension) => dimension.final_score < 60)) {
    flags.push({
      id: "overall_score_masks_weakness",
      label: "Aggregate score may mask weak spots",
      message: "A healthy or neutral aggregate score is coexisting with at least one weak dimension, so the report should be read as uneven rather than uniformly strong.",
      severity: "info"
    });
  }

  return {
    overall_risk_flags: flags,
    weakest_dimension_note: weakestDimensionNote(options.dimensionScores)
  };
}

function syntheticDimensionAlert(score: DimensionScoreResult): AlertResult | null {
  if (score.final_score >= 60) {
    return null;
  }

  const weakLabel = score.final_score < 45 ? `${score.label} is fragile` : `${score.label} is weakening`;
  const message = score.freshness_status === "stale"
    ? `${score.label} scored ${score.final_score}, and key inputs are stale, so this weakness may not fully reflect current conditions.`
    : `${score.label} scored ${score.final_score}, which is below a healthy threshold for this framework.`;

  return {
    id: `dimension_score_${score.id}`,
    label: weakLabel,
    priority: score.final_score < 45 ? 1 : 2,
    category: "dimension",
    dimension_id: score.id,
    message
  };
}

function syntheticFreshnessAlert(score: DimensionScoreResult): AlertResult | null {
  if (score.freshness_status === "fresh") {
    return null;
  }

  const labelByDimension: Record<string, string> = {
    housing: "Housing data is stale",
    growth: "Growth data is based on delayed releases"
  };

  return {
    id: `freshness_${score.id}`,
    label: score.freshness_status === "stale" ? labelByDimension[score.id] ?? `${score.label} data is stale` : `${score.label} data is delayed`,
    priority: score.freshness_status === "stale" ? 1 : 2,
    category: "freshness",
    dimension_id: score.id,
    message:
      score.data_quality_note ??
      (score.freshness_status === "stale"
        ? `${score.label} relies on stale key series.`
        : `${score.label} relies on delayed key series.`)
  };
}

export function enrichAlerts(report: MacroHealthOutput) {
  const baseAlerts = report.alerts.map((alert) => ({
    ...alert,
    category: alert.category ?? "scoring"
  }));

  const syntheticAlerts = Object.values(report.dimension_scores)
    .flatMap((score) => [syntheticDimensionAlert(score), syntheticFreshnessAlert(score)])
    .filter((alert): alert is AlertResult => alert !== null);

  const deduped = new Map<string, AlertResult>();
  for (const alert of [...baseAlerts, ...syntheticAlerts]) {
    if (!deduped.has(alert.id)) {
      deduped.set(alert.id, alert);
    }
  }

  return [...deduped.values()].sort((left, right) => left.priority - right.priority);
}

export function buildFreshnessDimensionWarnings(dimensionScores: Record<string, DimensionScoreResult>) {
  return Object.values(dimensionScores)
    .filter((dimension) => dimension.freshness_status === "stale" || dimension.freshness_status === "lagging")
    .map<ReportWarning>((dimension) => ({
      code: `dimension_freshness_${dimension.id}`,
      severity: dimension.freshness_status === "stale" ? "warning" : "info",
      title: `${dimension.label} depends on ${dimension.freshness_status === "stale" ? "stale" : "delayed"} key series`,
      message:
        dimension.data_quality_note ??
        `${dimension.label} relies on key series with release timing concerns: ${(DIMENSION_KEY_SERIES_LABELS[dimension.id] ?? []).join(", ")}.`
    }));
}
