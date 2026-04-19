import { SERIES_CATALOG } from "@/lib/config/series-catalog";
import { METADATA_AWARE_SERIES_PROFILES } from "@/lib/report/release-profiles";
import type {
  FreshnessStatus,
  RawSeriesMetadata,
  ReleaseStatus,
  ReportWarning,
  SeriesCatalogItem,
  SeriesFreshness,
  TemporalAlignmentStatus
} from "@/types/report";

function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function ageInDays(dateLike: string, now: Date): number {
  const currentDay = startOfUtcDay(now).getTime();
  const targetDay = startOfUtcDay(new Date(`${dateLike}T00:00:00Z`)).getTime();
  return Math.max(0, Math.floor((currentDay - targetDay) / 86_400_000));
}

function differenceInDays(leftDate: string, rightDate: string): number {
  const left = startOfUtcDay(new Date(`${leftDate}T00:00:00Z`)).getTime();
  const right = startOfUtcDay(new Date(`${rightDate}T00:00:00Z`)).getTime();
  return Math.abs(Math.floor((left - right) / 86_400_000));
}

function periodDays(frequency: SeriesCatalogItem["frequency"]): number {
  switch (frequency) {
    case "daily":
      return 1;
    case "weekly":
      return 7;
    case "monthly":
      return 31;
    case "quarterly":
      return 92;
    default:
      return 30;
  }
}

function coerceDateString(dateLike: string | null | undefined): string | null {
  if (!dateLike) {
    return null;
  }

  const parsed = new Date(dateLike);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed.toISOString().slice(0, 10);
}

function releaseStatusToFreshnessStatus(status: ReleaseStatus): FreshnessStatus {
  if (status === "stale") {
    return "stale";
  }

  if (status === "delayed") {
    return "lagging";
  }

  return "fresh";
}

function compareStatus(left: FreshnessStatus, right: FreshnessStatus): FreshnessStatus {
  const rank: Record<FreshnessStatus, number> = {
    fresh: 0,
    lagging: 1,
    stale: 2
  };

  return rank[left] >= rank[right] ? left : right;
}

function evaluateReleaseStatus(seriesConfig: SeriesCatalogItem, metadata: RawSeriesMetadata, now: Date) {
  const observationDate = metadata.observation_date ?? metadata.last_date;
  const observationAgeDays = ageInDays(observationDate, now);
  const sourceLastUpdated = coerceDateString(metadata.source_last_updated ?? null);
  const sourceUpdateAgeDays = sourceLastUpdated ? ageInDays(sourceLastUpdated, now) : null;
  const profile = METADATA_AWARE_SERIES_PROFILES[seriesConfig.id];

  if (!profile || !sourceLastUpdated) {
    let releaseStatus: ReleaseStatus = "fresh";
    if (observationAgeDays > 150) {
      releaseStatus = "stale";
    } else if (observationAgeDays > 60) {
      releaseStatus = "delayed";
    } else if (observationAgeDays > periodDays(seriesConfig.frequency)) {
      releaseStatus = "expected_lag";
    }

    return {
      observation_date: observationDate,
      observation_age_days: observationAgeDays,
      source_last_updated: sourceLastUpdated,
      source_update_age_days: sourceUpdateAgeDays,
      expected_release_lag_days: metadata.expected_release_lag_days ?? null,
      release_status: releaseStatus,
      status: releaseStatusToFreshnessStatus(releaseStatus),
      metadata_aware: false,
      reason: "Release status is estimated from observation recency because source metadata is unavailable."
    };
  }

  const expectedObservationAgeDays = periodDays(seriesConfig.frequency) + profile.expected_release_lag_days;
  const delayedThreshold = expectedObservationAgeDays + profile.delayed_grace_days;

  let releaseStatus: ReleaseStatus;
  let reason: string;

  if (observationAgeDays <= periodDays(seriesConfig.frequency)) {
    releaseStatus = "fresh";
    reason = "Latest observation is current relative to the series frequency.";
  } else if (observationAgeDays <= expectedObservationAgeDays) {
    releaseStatus = "expected_lag";
    reason = "Latest observation is still within the normal release window for this series.";
  } else if (sourceUpdateAgeDays !== null && sourceUpdateAgeDays <= profile.recent_update_window_days) {
    releaseStatus = "expected_lag";
    reason = "Observation date is older, but the source was updated recently, so the lag still looks consistent with normal publication timing.";
  } else if (observationAgeDays <= delayedThreshold) {
    releaseStatus = "delayed";
    reason = "The source appears behind its expected release window, but not yet stale.";
  } else {
    releaseStatus = "stale";
    reason = "The source is materially behind its expected release window, so this series should be treated as stale.";
  }

  return {
    observation_date: observationDate,
    observation_age_days: observationAgeDays,
    source_last_updated: sourceLastUpdated,
    source_update_age_days: sourceUpdateAgeDays,
    expected_release_lag_days: profile.expected_release_lag_days,
    release_status: releaseStatus,
    status: releaseStatusToFreshnessStatus(releaseStatus),
    metadata_aware: true,
    reason
  };
}

export function buildTemporalAlignmentDiagnostics(asOf: Record<string, string> | null) {
  if (!asOf) {
    return {
      earliest_as_of: null,
      latest_as_of: null,
      span_days: null,
      status: "not_applicable" as TemporalAlignmentStatus,
      warnings: [] as ReportWarning[]
    };
  }

  const dates = Object.values(asOf).filter(Boolean).sort();
  if (!dates.length) {
    return {
      earliest_as_of: null,
      latest_as_of: null,
      span_days: null,
      status: "not_applicable" as TemporalAlignmentStatus,
      warnings: [] as ReportWarning[]
    };
  }

  const earliest = dates[0];
  const latest = dates[dates.length - 1];
  const spanDays = differenceInDays(earliest, latest);

  let status: TemporalAlignmentStatus = "aligned";
  if (spanDays > 75) {
    status = "divergent";
  } else if (spanDays > 30) {
    status = "mixed";
  }

  const warnings: ReportWarning[] =
    status === "aligned"
      ? []
      : [
          {
            code: `report_temporal_alignment_${status}`,
            severity: status === "divergent" ? "warning" : "info",
            title: "Report dates are not aligned",
            message: `Dimension as_of dates span ${spanDays} days from ${earliest} to ${latest}, so the report blends releases from different periods.`
          }
        ];

  return {
    earliest_as_of: earliest,
    latest_as_of: latest,
    span_days: spanDays,
    status,
    warnings
  };
}

export function buildFreshnessDiagnostics(rawSeriesMetadata: Record<string, RawSeriesMetadata>, now = new Date()) {
  const series = Object.values(SERIES_CATALOG)
    .filter((seriesConfig) => rawSeriesMetadata[seriesConfig.id])
    .map<SeriesFreshness>((seriesConfig) => {
      const metadata = rawSeriesMetadata[seriesConfig.id];
      const releaseEvaluation = evaluateReleaseStatus(seriesConfig, metadata, now);

      return {
        series_id: seriesConfig.id,
        label: seriesConfig.label,
        frequency: seriesConfig.frequency,
        source: seriesConfig.source,
        last_date: metadata.last_date,
        age_days: releaseEvaluation.observation_age_days,
        status: releaseEvaluation.status,
        observation_date: releaseEvaluation.observation_date,
        observation_age_days: releaseEvaluation.observation_age_days,
        source_last_updated: releaseEvaluation.source_last_updated,
        source_update_age_days: releaseEvaluation.source_update_age_days,
        expected_release_lag_days: releaseEvaluation.expected_release_lag_days,
        release_status: releaseEvaluation.release_status,
        metadata_aware: releaseEvaluation.metadata_aware,
        reason: releaseEvaluation.reason
      };
    });

  const overallStatus = series.reduce<FreshnessStatus>((status, item) => compareStatus(status, item.status), "fresh");

  const warnings = series
    .filter((item) => item.release_status === "delayed" || item.release_status === "stale")
    .map<ReportWarning>((item) => ({
      code: `series_${item.release_status}_${item.series_id.toLowerCase()}`,
      severity: item.release_status === "stale" ? "warning" : "info",
      title: `${item.label} is ${item.release_status}`,
      message:
        item.release_status === "stale"
          ? `${item.label} is materially outside its expected release window. Observation date: ${item.observation_date}. Source last updated: ${item.source_last_updated ?? "unknown"}.`
          : `${item.label} appears delayed relative to its expected release window. Observation date: ${item.observation_date}. Source last updated: ${item.source_last_updated ?? "unknown"}.`
    }));

  return {
    overall_status: overallStatus,
    series,
    warnings
  };
}
