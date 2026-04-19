import type {
  AlertResult,
  DiagnosticSeverity,
  DimensionScoreResult,
  MacroHealthReportPayload,
  ReleaseStatus
} from "@/types/report";

type DashboardAlertCategory = "scoring" | "dimension" | "freshness";

export interface ReportDashboardViewModel {
  reportMeta: {
    reportName: string;
    generatedAt: string;
    mode: "live" | "sample";
    schemaVersion: string;
    overallAsOfRange: {
      earliest: string | null;
      latest: string | null;
      spanDays: number | null;
      status: "aligned" | "mixed" | "divergent" | "not_applicable";
    };
  };
  heroSummary: {
    overallScore: number;
    overallBand: "healthy" | "neutral" | "weak" | "fragile";
    headline: string;
    readerTakeaway: string;
    reportConfidence: "high" | "medium" | "low";
    confidenceNote: string;
    overallInterpretationMode: "balanced" | "uneven" | "weakest_link_dominant" | "low_confidence_neutral";
    weakestDimensionNote?: string;
  };
  dimensions: Array<{
    id: string;
    label: string;
    goal: string;
    score: number;
    band: "healthy" | "neutral" | "weak" | "fragile";
    trend: string;
    asOfDate: string | null;
    freshnessStatus: "fresh" | "lagging" | "stale";
    confidenceNote?: string;
    dataQualityNote?: string;
    keySeries: Array<{
      seriesId: string;
      label: string;
      frequency: string;
      source: string;
      observationDate: string;
      sourceLastUpdated: string | null;
      releaseStatus: ReleaseStatus;
      reason: string;
      valueDisplay: string | null;
      deltaDisplay: string | null;
    }>;
    ruleBreakdown: Array<{
      id: string;
      kind: "rule" | "overlay";
      scoreDelta: number;
      reason: string;
      matchedValue?: string | number;
    }>;
  }>;
  weakestDimensionId?: string;
  alerts: {
    topAlerts: DashboardAlert[];
    alertsFull: DashboardAlert[];
  };
  diagnostics: {
    overallFreshness: "fresh" | "lagging" | "stale";
    temporalAlignmentStatus: "aligned" | "mixed" | "divergent" | "not_applicable";
    warnings: Array<{
      code: string;
      severity: DiagnosticSeverity;
      title: string;
      message: string;
    }>;
    derivationNotes: string[];
    sourceNotes: string[];
  };
}

export interface DashboardAlert {
  id: string;
  label: string;
  message: string;
  severity: DiagnosticSeverity;
  category: DashboardAlertCategory;
  priority: number;
  dimensionId?: string;
}

function inferAlertSeverity(alert: AlertResult, dimensionScores: Record<string, DimensionScoreResult>): DiagnosticSeverity {
  if (alert.category === "dimension") {
    const dimension = alert.dimension_id ? dimensionScores[alert.dimension_id] : undefined;
    if (dimension && dimension.final_score < 45) {
      return "error";
    }

    return "warning";
  }

  if (alert.category === "freshness") {
    const dimension = alert.dimension_id ? dimensionScores[alert.dimension_id] : undefined;
    return dimension?.freshness_status === "stale" ? "warning" : "info";
  }

  return alert.priority <= 1 ? "warning" : "info";
}

function normalizeAlertCategory(category?: AlertResult["category"]): DashboardAlertCategory {
  if (category === "dimension" || category === "freshness") {
    return category;
  }

  return "scoring";
}

function mapReportAlert(alert: AlertResult, dimensionScores: Record<string, DimensionScoreResult>): DashboardAlert {
  return {
    id: alert.id,
    label: alert.label,
    message: alert.message ?? "",
    severity: inferAlertSeverity(alert, dimensionScores),
    category: normalizeAlertCategory(alert.category),
    priority: alert.priority,
    dimensionId: alert.dimension_id
  };
}

function warningCategoryFromMessage(title: string, message: string): DashboardAlertCategory {
  const normalized = `${title} ${message}`.toLowerCase();
  if (
    normalized.includes("fresh") ||
    normalized.includes("stale") ||
    normalized.includes("lag") ||
    normalized.includes("delay") ||
    normalized.includes("alignment")
  ) {
    return "freshness";
  }

  return "scoring";
}

function dedupeAlerts(alerts: DashboardAlert[]) {
  const deduped = new Map<string, DashboardAlert>();

  for (const alert of alerts) {
    const key = `${alert.category}:${alert.label}`;
    if (!deduped.has(key)) {
      deduped.set(key, alert);
    }
  }

  return [...deduped.values()].sort((left, right) => left.priority - right.priority || left.label.localeCompare(right.label));
}

export function mapReportPayloadToDashboardModel(payload: MacroHealthReportPayload): ReportDashboardViewModel {
  const dimensionEntries = Object.values(payload.report.dimension_scores);
  const weakestDimension = [...dimensionEntries].sort((left, right) => left.final_score - right.final_score)[0];
  const dimensionScores = payload.report.dimension_scores;

  const dimensions = dimensionEntries.map((dimension) => ({
    id: dimension.id,
    label: dimension.label,
    goal: dimension.goal,
    score: dimension.final_score,
    band: dimension.band,
    trend: dimension.trend_vs_previous,
    asOfDate: dimension.as_of_date ?? null,
    freshnessStatus: dimension.freshness_status ?? "fresh",
    confidenceNote: dimension.confidence_note,
    dataQualityNote: dimension.data_quality_note,
    keySeries: (dimension.key_series ?? []).map((series) => ({
      seriesId: series.series_id,
      label: series.label,
      frequency: series.frequency,
      source: series.source,
      observationDate: series.observation_date,
      sourceLastUpdated: series.source_last_updated,
      releaseStatus: series.release_status,
      reason: series.reason,
      valueDisplay: null,
      deltaDisplay: null
    })),
    ruleBreakdown: [...dimension.triggered_rules, ...dimension.overlay_adjustments].map((item) => ({
      id: item.id,
      kind: (item.kind === "overlay" ? "overlay" : "rule") as "rule" | "overlay",
      scoreDelta: item.score_delta,
      reason: item.reason,
      matchedValue: item.matched_value
    }))
  }));

  const reportAlerts = payload.report.alerts.map((alert) => mapReportAlert(alert, dimensionScores));
  const reportAlertsByLabel = new Map(reportAlerts.map((alert) => [alert.label, alert] as const));

  const topAlerts = payload.summary.top_alerts.slice(0, 3).map((label, index) => {
    const matched = reportAlertsByLabel.get(label);
    if (matched) {
      return matched;
    }

    return {
      id: `summary_top_alert_${index}`,
      label,
      message: "",
      severity: "info" as const,
      category: "scoring" as const,
      priority: index + 1
    };
  });

  const fullAlerts = dedupeAlerts([
    ...reportAlerts,
    ...(payload.report.overall.overall_risk_flags ?? []).map((flag, index) => ({
      id: flag.id,
      label: flag.label,
      message: flag.message,
      severity: flag.severity,
      category: "scoring" as const,
      priority: index + 1
    })),
    ...payload.diagnostics.warnings.map((warning, index) => ({
      id: warning.code,
      label: warning.title,
      message: warning.message,
      severity: warning.severity,
      category: warningCategoryFromMessage(warning.title, warning.message),
      priority: index + 2
    }))
  ]);

  return {
    reportMeta: {
      reportName: payload.report_name,
      generatedAt: payload.generated_at,
      mode: payload.data_mode,
      schemaVersion: payload.schema_version,
      overallAsOfRange: {
        earliest: payload.diagnostics.temporal_alignment.earliest_as_of,
        latest: payload.diagnostics.temporal_alignment.latest_as_of,
        spanDays: payload.diagnostics.temporal_alignment.span_days,
        status: payload.diagnostics.temporal_alignment.status
      }
    },
    heroSummary: {
      overallScore: payload.report.overall.final_score,
      overallBand: payload.report.overall.band,
      headline: payload.summary.headline,
      readerTakeaway: payload.summary.reader_takeaway,
      reportConfidence: payload.report_confidence,
      confidenceNote: payload.confidence_note,
      overallInterpretationMode: payload.overall_interpretation_mode,
      weakestDimensionNote: payload.report.overall.weakest_dimension_note
    },
    dimensions,
    weakestDimensionId: weakestDimension?.id,
    alerts: {
      topAlerts,
      alertsFull: fullAlerts
    },
    diagnostics: {
      overallFreshness: payload.diagnostics.freshness.overall_status,
      temporalAlignmentStatus: payload.diagnostics.temporal_alignment.status,
      warnings: payload.diagnostics.warnings,
      derivationNotes: payload.derivation_notes,
      sourceNotes: [`Fetch layer — ${payload.data_sources.primary_fetch_layer}`, ...payload.data_sources.notes]
    }
  };
}
