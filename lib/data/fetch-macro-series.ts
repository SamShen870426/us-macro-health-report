import { SERIES_CATALOG } from "@/lib/config/series-catalog";
import { getServerEnv } from "@/lib/data/env";
import { fetchFredSeries, fetchFredSeriesMetadata } from "@/lib/data/providers/fred";
import { METADATA_AWARE_SERIES_IDS } from "@/lib/report/release-profiles";
import type { Observation } from "@/types/report";

export async function fetchMacroDataBundle(): Promise<{
  seriesMap: Record<string, Observation[]>;
  sourceMetadataMap: Record<string, { source_last_updated: string | null }>;
}> {
  const env = getServerEnv();
  const seriesEntries = Object.values(SERIES_CATALOG);

  const seriesPairs = await Promise.all(
    seriesEntries.map(async (seriesConfig) => {
      const observations = await fetchFredSeries(seriesConfig.id, env.FRED_API_KEY);
      return [seriesConfig.id, observations] as const;
    })
  );

  const metadataPairs = await Promise.all(
    METADATA_AWARE_SERIES_IDS.map(async (seriesId) => {
      const metadata = await fetchFredSeriesMetadata(seriesId, env.FRED_API_KEY);
      return [seriesId, { source_last_updated: metadata.last_updated }] as const;
    })
  );

  return {
    seriesMap: Object.fromEntries(seriesPairs),
    sourceMetadataMap: Object.fromEntries(metadataPairs)
  };
}
