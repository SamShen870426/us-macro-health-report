import type { Observation } from "@/types/report";

const FRED_API_BASE_URL = "https://api.stlouisfed.org/fred/series/observations";
const FRED_SERIES_BASE_URL = "https://api.stlouisfed.org/fred/series";
const FRED_CSV_BASE_URL = "https://fred.stlouisfed.org/graph/fredgraph.csv";

function compactObservations(observations: Observation[]): Observation[] {
  return observations.filter((point) => Number.isFinite(point.value));
}

function parseValue(rawValue: string | number): number {
  const value = typeof rawValue === "string" ? rawValue.trim() : rawValue;

  if (value === "" || value === ".") {
    return Number.NaN;
  }

  return Number(value);
}

async function fetchFromFredApi(seriesId: string, apiKey: string): Promise<Observation[]> {
  const url = new URL(FRED_API_BASE_URL);
  url.searchParams.set("series_id", seriesId);
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("file_type", "json");
  url.searchParams.set("sort_order", "asc");
  url.searchParams.set("limit", "100000");

  const response = await fetch(url, {
    next: { revalidate: 60 * 60 }
  });

  if (!response.ok) {
    throw new Error(`FRED API request failed for ${seriesId}: ${response.status} ${response.statusText}`);
  }

  const payload = (await response.json()) as {
    observations?: Array<{ date: string; value: string }>;
  };

  return compactObservations(
    (payload.observations ?? []).map((point) => ({
      date: point.date,
      value: parseValue(point.value)
    }))
  );
}

async function fetchFromFredCsv(seriesId: string): Promise<Observation[]> {
  const url = new URL(FRED_CSV_BASE_URL);
  url.searchParams.set("id", seriesId);

  const response = await fetch(url, {
    next: { revalidate: 60 * 60 }
  });

  if (!response.ok) {
    throw new Error(`FRED CSV fallback failed for ${seriesId}: ${response.status} ${response.statusText}`);
  }

  const text = await response.text();
  const rows = text.trim().split(/\r?\n/).slice(1);

  return compactObservations(
    rows.map((row) => {
      const [date, rawValue = ""] = row.split(",", 2);
      return {
        date,
        value: parseValue(rawValue)
      };
    })
  );
}

export async function fetchFredSeries(seriesId: string, apiKey?: string): Promise<Observation[]> {
  if (apiKey) {
    return fetchFromFredApi(seriesId, apiKey);
  }

  return fetchFromFredCsv(seriesId);
}

export async function fetchFredSeriesMetadata(
  seriesId: string,
  apiKey?: string
): Promise<{
  id: string;
  last_updated: string | null;
  title: string | null;
  frequency: string | null;
  units: string | null;
  seasonal_adjustment: string | null;
}> {
  const url = new URL(FRED_SERIES_BASE_URL);
  url.searchParams.set("series_id", seriesId);
  url.searchParams.set("file_type", "json");

  if (apiKey) {
    url.searchParams.set("api_key", apiKey);
  }

  const response = await fetch(url, {
    next: { revalidate: 60 * 60 }
  });

  if (!response.ok) {
    throw new Error(`FRED series metadata request failed for ${seriesId}: ${response.status} ${response.statusText}`);
  }

  const payload = (await response.json()) as {
    seriess?: Array<{
      id: string;
      title?: string;
      last_updated?: string;
      frequency?: string;
      units?: string;
      seasonal_adjustment?: string;
    }>;
  };

  const series = payload.seriess?.[0];
  if (!series) {
    throw new Error(`FRED series metadata missing for ${seriesId}.`);
  }

  return {
    id: series.id,
    last_updated: series.last_updated ?? null,
    title: series.title ?? null,
    frequency: series.frequency ?? null,
    units: series.units ?? null,
    seasonal_adjustment: series.seasonal_adjustment ?? null
  };
}
