import { SERIES_CATALOG } from "@/lib/config/series-catalog";

export interface MetadataAwareReleaseProfile {
  expected_release_lag_days: number;
  recent_update_window_days: number;
  delayed_grace_days: number;
}

export const METADATA_AWARE_SERIES_PROFILES: Record<string, MetadataAwareReleaseProfile> = {
  [SERIES_CATALOG.corePce.id]: {
    expected_release_lag_days: 45,
    recent_update_window_days: 21,
    delayed_grace_days: 21
  },
  [SERIES_CATALOG.realPce.id]: {
    expected_release_lag_days: 45,
    recent_update_window_days: 21,
    delayed_grace_days: 21
  },
  [SERIES_CATALOG.housingStarts.id]: {
    expected_release_lag_days: 25,
    recent_update_window_days: 14,
    delayed_grace_days: 28
  },
  [SERIES_CATALOG.buildingPermits.id]: {
    expected_release_lag_days: 25,
    recent_update_window_days: 14,
    delayed_grace_days: 28
  },
  [SERIES_CATALOG.fhfaUsHpi.id]: {
    expected_release_lag_days: 60,
    recent_update_window_days: 35,
    delayed_grace_days: 35
  }
};

export const METADATA_AWARE_SERIES_IDS = Object.keys(METADATA_AWARE_SERIES_PROFILES);
