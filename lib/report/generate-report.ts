import scoringRulesJson from "@/lib/config/scoring-rules.json";
import { fetchMacroDataBundle } from "@/lib/data/fetch-macro-series";
import { buildMacroInput } from "@/lib/metrics/derived-metrics";
import {
  buildFreshnessDimensionWarnings,
  buildOverallRiskFlags,
  computeReportConfidence,
  enrichAlerts,
  enrichDimensionsWithFreshness
} from "@/lib/report/confidence";
import { buildFreshnessDiagnostics, buildTemporalAlignmentDiagnostics } from "@/lib/report/diagnostics";
import { ReportGenerationError } from "@/lib/report/errors";
import { scoreMacroHealthReport } from "@/lib/scoring/engine";
import type {
  AlertResult,
  DimensionScoreResult,
  MacroHealthInput,
  MacroHealthOutput,
  MacroHealthReportPayload,
  OverallInterpretationMode,
  ReportMode,
  ReportConfidence,
  ReportWarning
} from "@/types/report";
import type { MacroHealthScoringConfig } from "@/types/scoring";

const scoringRules = scoringRulesJson as MacroHealthScoringConfig;
const REPORT_SCHEMA_VERSION = "2026-04-19";

const SAMPLE_INPUT: MacroHealthInput = {
  inflation: {
    core_cpi_yoy: 3.6,
    core_cpi_trend_3m: "flat",
    core_pce_yoy: 2.9,
    core_cpi_core_pce_alignment: "both_hot"
  },
  labor: {
    unemployment_gap_vs_12m_avg: 0.25,
    claims_4w_vs_12w: 8.5,
    lfpr_gap_vs_6m_avg: -0.1,
    wage_yoy: 3.9,
    sahm_rule: 0.38
  },
  growth: {
    real_pce_3m_change: -0.4,
    housing_starts_3m_change: -7.2,
    building_permits_3m_change: -6.1
  },
  financial_conditions: {
    fedfunds_rate: 4.75,
    stlfsi4_current: 0.24,
    stlfsi4_4w_change: 0.18
  },
  housing: {
    mortgage30_rate: 6.82,
    housing_starts_3m_change: -7.2,
    building_permits_3m_change: -6.1,
    fhfa_hpi_yoy: 4.8
  }
};

function pickStrongestAndWeakestDimensions(report: MacroHealthOutput) {
  const dimensionList = Object.values(report.dimension_scores);
  const sortedByScore = [...dimensionList].sort((left, right) => left.final_score - right.final_score);

  return {
    strongestDimension: sortedByScore[sortedByScore.length - 1],
    weakestDimension: sortedByScore[0],
    secondWeakestDimension: sortedByScore[1]
  };
}

function buildOverallInterpretationMode(options: {
  report: MacroHealthOutput;
  reportConfidence: ReportConfidence;
}): OverallInterpretationMode {
  const { weakestDimension } = pickStrongestAndWeakestDimensions(options.report);
  const laggingOrStaleDimensions = Object.values(options.report.dimension_scores).filter(
    (dimension) => dimension.freshness_status === "lagging" || dimension.freshness_status === "stale"
  );

  if (options.report.overall.band === "healthy" && weakestDimension && weakestDimension.final_score < 60) {
    return "weakest_link_dominant";
  }

  if (options.report.overall.band === "neutral" && weakestDimension && weakestDimension.final_score < 60) {
    return "uneven";
  }

  if (options.report.overall.band === "neutral" && options.reportConfidence !== "high" && laggingOrStaleDimensions.length >= 2) {
    return "low_confidence_neutral";
  }

  return "balanced";
}

function summarizeSupportiveConstraint(options: {
  report: MacroHealthOutput;
  weakestDimension?: DimensionScoreResult;
  secondWeakestDimension?: DimensionScoreResult;
}) {
  const dimensionList = Object.values(options.report.dimension_scores);
  const secondaryDimension =
    options.secondWeakestDimension ??
    dimensionList.find((dimension) => dimension.id !== options.weakestDimension?.id && dimension.freshness_status !== "fresh") ??
    dimensionList.find((dimension) => dimension.id !== options.weakestDimension?.id && dimension.final_score < 70);

  if (!secondaryDimension) {
    return "the aggregate still depends on stronger dimensions to offset weaker areas";
  }

  if (secondaryDimension.freshness_status === "stale") {
    return `${secondaryDimension.label} is only modestly supported and still relies on stale inputs`;
  }

  if (secondaryDimension.freshness_status === "lagging") {
    return `${secondaryDimension.label} is only modestly supported and is being read through delayed inputs`;
  }

  if (secondaryDimension.final_score < 70) {
    return `${secondaryDimension.label} is only modestly supported`;
  }

  return `${secondaryDimension.label} is helping offset weaker pockets`;
}

function buildHeadline(options: {
  report: MacroHealthOutput;
  reportConfidence: ReportConfidence;
  confidenceNote: string;
  interpretationMode: OverallInterpretationMode;
  weakestDimension?: DimensionScoreResult;
}) {
  const { report, reportConfidence, confidenceNote, interpretationMode, weakestDimension } = options;

  if (interpretationMode === "uneven" && weakestDimension) {
    const confidenceClause =
      reportConfidence === "high" ? "" : ` ${confidenceNote}`;

    return `Overall macro-housing health is ${report.overall.band}, but the report is uneven and dragged by weak ${weakestDimension.label}.${confidenceClause}`.trim();
  }

  if (interpretationMode === "weakest_link_dominant" && weakestDimension) {
    const confidenceClause =
      reportConfidence === "high" ? "" : ` ${confidenceNote}`;

    return `Overall macro-housing health reads ${report.overall.band}, but the weakest-link signal still matters because ${weakestDimension.label} is weak at ${weakestDimension.final_score}.${confidenceClause}`.trim();
  }

  if (interpretationMode === "low_confidence_neutral") {
    return `Overall macro-housing health is ${report.overall.band}, but that headline carries ${reportConfidence} confidence because several dimensions rely on stale or delayed releases.`.trim();
  }

  const freshnessClause = reportConfidence === "high" ? "" : ` ${confidenceNote}`;

  return `Overall macro-housing health is ${report.overall.band} with a score of ${report.overall.final_score}.${freshnessClause}`.trim();
}

function buildReaderTakeaway(options: {
  report: MacroHealthOutput;
  interpretationMode: OverallInterpretationMode;
  weakestDimension?: DimensionScoreResult;
  secondWeakestDimension?: DimensionScoreResult;
}) {
  const { report, interpretationMode, weakestDimension, secondWeakestDimension } = options;
  const supportiveConstraint = summarizeSupportiveConstraint({
    report,
    weakestDimension,
    secondWeakestDimension
  });

  if (weakestDimension && weakestDimension.final_score < 60) {
    return `Do not read this report as uniformly ${report.overall.band}; ${weakestDimension.label} remains weak, and ${supportiveConstraint}.`;
  }

  if (interpretationMode === "low_confidence_neutral") {
    return "Treat this report as directionally useful rather than definitive; the aggregate read is neutral, but several dimensions still depend on delayed or stale releases.";
  }

  return `Read the aggregate score alongside the dimension mix; ${supportiveConstraint}.`;
}

function summaryAlertRank(options: {
  alert: AlertResult;
  weakestDimensionId?: string;
}) {
  const { alert, weakestDimensionId } = options;

  if (weakestDimensionId && alert.dimension_id === weakestDimensionId && alert.category === "dimension") {
    return 0;
  }

  if (weakestDimensionId && alert.dimension_id === weakestDimensionId) {
    return 1;
  }

  if (alert.category === "dimension") {
    return 2;
  }

  if (alert.category === "scoring") {
    return 3;
  }

  if (alert.category === "freshness") {
    return 4;
  }

  return 5;
}

function buildTopAlertsForSummary(options: {
  report: MacroHealthOutput;
  weakestDimension?: DimensionScoreResult;
}) {
  const rankedAlerts = [...options.report.alerts].sort((left, right) => {
    const rankDifference =
      summaryAlertRank({ alert: left, weakestDimensionId: options.weakestDimension?.id }) -
      summaryAlertRank({ alert: right, weakestDimensionId: options.weakestDimension?.id });

    if (rankDifference !== 0) {
      return rankDifference;
    }

    return left.priority - right.priority;
  });

  return rankedAlerts.map((alert) => alert.label);
}

function buildNarrativeSummary(options: {
  report: MacroHealthOutput;
  reportConfidence: ReportConfidence;
  confidenceNote: string;
}) {
  const { report, reportConfidence, confidenceNote } = options;
  const { strongestDimension, weakestDimension, secondWeakestDimension } = pickStrongestAndWeakestDimensions(report);
  const interpretationMode = buildOverallInterpretationMode({
    report,
    reportConfidence
  });

  return {
    interpretationMode,
    headline: buildHeadline({
      report,
      reportConfidence,
      confidenceNote,
      interpretationMode,
      weakestDimension
    }),
    strongest_dimension: `${strongestDimension.label} is the strongest dimension at ${strongestDimension.final_score}.`,
    weakest_dimension: `${weakestDimension.label} is the weakest dimension at ${weakestDimension.final_score}.`,
    reader_takeaway: buildReaderTakeaway({
      report,
      interpretationMode,
      weakestDimension,
      secondWeakestDimension
    }),
    top_alerts: buildTopAlertsForSummary({
      report,
      weakestDimension
    })
  };
}

function buildEnrichedReport(options: {
  baseReport: MacroHealthOutput;
  asOf: Record<string, string> | null;
  freshnessDiagnostics: {
    overall_status: "fresh" | "lagging" | "stale";
    series: MacroHealthReportPayload["diagnostics"]["freshness"]["series"];
  };
  temporalAlignmentStatus: "aligned" | "mixed" | "divergent" | "not_applicable";
}) {
  const dimensionScores = enrichDimensionsWithFreshness({
    dimensionScores: options.baseReport.dimension_scores,
    asOf: options.asOf,
    freshnessSeries: options.freshnessDiagnostics.series
  }) as Record<string, DimensionScoreResult>;

  const { report_confidence, confidence_note } = computeReportConfidence({
    dimensionScores,
    temporalAlignmentStatus: options.temporalAlignmentStatus
  });

  const riskFlags = buildOverallRiskFlags({
    overallScore: options.baseReport.overall.final_score,
    dimensionScores,
    reportConfidence: report_confidence
  });

  const report: MacroHealthOutput = {
    ...options.baseReport,
    dimension_scores: dimensionScores,
    overall: {
      ...options.baseReport.overall,
      ...riskFlags
    },
    alerts: []
  };

  report.alerts = enrichAlerts(report);

  return {
    report,
    report_confidence,
    confidence_note,
    dimension_warnings: buildFreshnessDimensionWarnings(dimensionScores)
  };
}

export async function generateMacroHealthReport(options?: {
  mode?: ReportMode;
  previousReport?: MacroHealthOutput;
}): Promise<MacroHealthReportPayload> {
  const mode = options?.mode ?? "live";
  const generatedAt = new Date().toISOString();
  const stagesCompleted: Array<"fetch" | "metrics" | "scoring" | "summary"> = [];

  const buildPayload = (payload: Omit<MacroHealthReportPayload, "schema_version" | "generated_at" | "request">): MacroHealthReportPayload => ({
    schema_version: REPORT_SCHEMA_VERSION,
    generated_at: generatedAt,
    request: {
      mode,
      generated_at: generatedAt
    },
    ...payload
  });

  if (mode === "sample") {
    try {
      const baseReport = scoreMacroHealthReport(SAMPLE_INPUT, options?.previousReport);
      stagesCompleted.push("scoring");
      const enriched = buildEnrichedReport({
        baseReport,
        asOf: null,
        freshnessDiagnostics: {
          overall_status: "fresh",
          series: []
        },
        temporalAlignmentStatus: "not_applicable"
      });
      const summary = buildNarrativeSummary({
        report: enriched.report,
        reportConfidence: enriched.report_confidence,
        confidenceNote: enriched.confidence_note
      });
      stagesCompleted.push("summary");

      return buildPayload({
        report_name: scoringRules.name,
        data_mode: "sample",
        report_confidence: enriched.report_confidence,
        confidence_note: enriched.confidence_note,
        overall_interpretation_mode: summary.interpretationMode,
        as_of: null,
        inputs: SAMPLE_INPUT,
        report: enriched.report,
        summary: {
          headline: summary.headline,
          strongest_dimension: summary.strongest_dimension,
          weakest_dimension: summary.weakest_dimension,
          reader_takeaway: summary.reader_takeaway,
          top_alerts: summary.top_alerts
        },
        derivation_notes: [],
        raw_series_metadata: {},
        data_sources: {
          primary_fetch_layer: "sample_input",
          reserved_api_keys: ["FRED_API_KEY", "BEA_API_KEY", "FHFA_API_KEY", "BLS_API_KEY"],
          notes: ["Sample mode bypasses live fetch and uses the agreed sample payload."]
        },
        diagnostics: {
          stages_completed: stagesCompleted,
          freshness: {
            overall_status: "fresh",
            series: []
          },
          temporal_alignment: {
            earliest_as_of: null,
            latest_as_of: null,
            span_days: null,
            status: "not_applicable"
          },
          warnings: []
        }
      });
    } catch (error) {
      throw new ReportGenerationError({
        code: "sample_report_generation_failed",
        message: error instanceof Error ? error.message : "Sample report generation failed",
        stage: stagesCompleted.includes("summary") ? "summary" : "scoring",
        cause: error
      });
    }
  }

  let warnings: ReportWarning[] = [];

  try {
    const { seriesMap, sourceMetadataMap } = await fetchMacroDataBundle();
    stagesCompleted.push("fetch");

    const liveInput = buildMacroInput(seriesMap);
    const enrichedRawSeriesMetadata = Object.fromEntries(
      Object.entries(liveInput.raw_series_metadata).map(([seriesId, metadata]) => [
        seriesId,
        {
          ...metadata,
          source_last_updated: sourceMetadataMap[seriesId]?.source_last_updated ?? null
        }
      ])
    );
    stagesCompleted.push("metrics");

    const freshness = buildFreshnessDiagnostics(enrichedRawSeriesMetadata, new Date(generatedAt));
    const temporalAlignment = buildTemporalAlignmentDiagnostics(liveInput.as_of);
    warnings = [...freshness.warnings, ...temporalAlignment.warnings];

    const baseReport = scoreMacroHealthReport(liveInput.inputs, options?.previousReport);
    stagesCompleted.push("scoring");
    const enriched = buildEnrichedReport({
      baseReport,
      asOf: liveInput.as_of,
      freshnessDiagnostics: freshness,
      temporalAlignmentStatus: temporalAlignment.status
    });
    warnings = [...warnings, ...enriched.dimension_warnings];

    const summary = buildNarrativeSummary({
      report: enriched.report,
      reportConfidence: enriched.report_confidence,
      confidenceNote: enriched.confidence_note
    });
    stagesCompleted.push("summary");

    return buildPayload({
      report_name: scoringRules.name,
      data_mode: "live",
      report_confidence: enriched.report_confidence,
      confidence_note: enriched.confidence_note,
      overall_interpretation_mode: summary.interpretationMode,
      as_of: liveInput.as_of,
      inputs: liveInput.inputs,
      report: enriched.report,
      summary: {
        headline: summary.headline,
        strongest_dimension: summary.strongest_dimension,
        weakest_dimension: summary.weakest_dimension,
        reader_takeaway: summary.reader_takeaway,
        top_alerts: summary.top_alerts
      },
      derivation_notes: liveInput.derivation_notes,
      raw_series_metadata: enrichedRawSeriesMetadata,
      data_sources: {
        primary_fetch_layer: "FRED-first via Next.js server route",
        reserved_api_keys: ["FRED_API_KEY", "BEA_API_KEY", "FHFA_API_KEY", "BLS_API_KEY"],
        notes: [
          "MVP currently prefers FRED wherever possible, including series whose upstream owners are BEA, FHFA, and BLS.",
          "Direct BEA, FHFA, and BLS provider config files are scaffolded so we can expand beyond FRED when needed."
        ]
      },
      diagnostics: {
        stages_completed: stagesCompleted,
        freshness,
        temporal_alignment: {
          earliest_as_of: temporalAlignment.earliest_as_of,
          latest_as_of: temporalAlignment.latest_as_of,
          span_days: temporalAlignment.span_days,
          status: temporalAlignment.status
        },
        warnings
      }
    });
  } catch (error) {
    if (error instanceof ReportGenerationError) {
      throw error;
    }

    const stage =
      stagesCompleted.length === 0
        ? "fetch"
        : !stagesCompleted.includes("metrics")
          ? "metrics"
          : !stagesCompleted.includes("scoring")
            ? "scoring"
            : "summary";

    throw new ReportGenerationError({
      code: "live_report_generation_failed",
      message: error instanceof Error ? error.message : "Live report generation failed",
      stage,
      cause: error,
      details: {
        stages_completed: stagesCompleted
      }
    });
  }
}
