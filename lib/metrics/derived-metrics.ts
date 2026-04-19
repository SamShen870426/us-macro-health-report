import { SERIES_CATALOG } from "@/lib/config/series-catalog";
import {
  average,
  difference,
  ensureEnoughData,
  last,
  latestDate,
  latestValue,
  movingAveragePercentChange,
  round,
  yoyFromLevels
} from "@/lib/metrics/utils";
import type { LiveInputBuildResult, Observation } from "@/types/report";

export function buildMacroInput(seriesMap: Record<string, Observation[]>): LiveInputBuildResult {
  const coreCpi = seriesMap[SERIES_CATALOG.coreCpi.id];
  const corePce = seriesMap[SERIES_CATALOG.corePce.id];
  const unemploymentRate = seriesMap[SERIES_CATALOG.unemploymentRate.id];
  const initialClaims = seriesMap[SERIES_CATALOG.initialClaims.id];
  const averageHourlyEarnings = seriesMap[SERIES_CATALOG.averageHourlyEarnings.id];
  const laborForceParticipationRate = seriesMap[SERIES_CATALOG.laborForceParticipationRate.id];
  const sahmRule = seriesMap[SERIES_CATALOG.sahmRule.id];
  const realPce = seriesMap[SERIES_CATALOG.realPce.id];
  const housingStarts = seriesMap[SERIES_CATALOG.housingStarts.id];
  const buildingPermits = seriesMap[SERIES_CATALOG.buildingPermits.id];
  const fedFundsRate = seriesMap[SERIES_CATALOG.fedFundsRate.id];
  const stlfsi4 = seriesMap[SERIES_CATALOG.stlfsi4.id];
  const mortgage30 = seriesMap[SERIES_CATALOG.mortgage30.id];
  const fhfaUsHpi = seriesMap[SERIES_CATALOG.fhfaUsHpi.id];

  const coreCpiYoySeries = coreCpi
    .map((_, index, series) => {
      if (index < 12) {
        return null;
      }

      return {
        date: series[index].date,
        value: ((series[index].value - series[index - 12].value) / series[index - 12].value) * 100
      };
    })
    .filter((point): point is Observation => point !== null);

  ensureEnoughData(coreCpiYoySeries, 6, "Core CPI trend");
  ensureEnoughData(unemploymentRate, 12, "Unemployment rate");
  ensureEnoughData(initialClaims, 12, "Initial claims");
  ensureEnoughData(laborForceParticipationRate, 6, "LFPR");
  ensureEnoughData(stlfsi4, 5, "STLFSI4");
  ensureEnoughData(fhfaUsHpi, 13, "FHFA HPI");

  const coreCpiTrendAvgCurrent = average(coreCpiYoySeries.slice(-3).map((point) => point.value));
  const coreCpiTrendAvgPrior = average(coreCpiYoySeries.slice(-6, -3).map((point) => point.value));
  const coreCpiTrendDelta = coreCpiTrendAvgCurrent - coreCpiTrendAvgPrior;

  let coreCpiTrend3m: "falling" | "flat" | "rising" = "flat";
  if (coreCpiTrendDelta <= -0.15) {
    coreCpiTrend3m = "falling";
  } else if (coreCpiTrendDelta >= 0.15) {
    coreCpiTrend3m = "rising";
  }

  const coreCpiYoy = yoyFromLevels(coreCpi);
  const corePceYoy = yoyFromLevels(corePce);

  let coreAlignment: "both_hot" | "both_cooling" | "mixed" = "mixed";
  if (coreCpiYoy >= 3.0 && corePceYoy >= 2.7) {
    coreAlignment = "both_hot";
  } else if (coreCpiYoy < 2.3 && corePceYoy < 2.7) {
    coreAlignment = "both_cooling";
  }

  const unemploymentCurrent = latestValue(unemploymentRate, "Unemployment rate");
  const unemployment12mAvg = average(unemploymentRate.slice(-12).map((point) => point.value));

  const claims4wAvg = average(initialClaims.slice(-4).map((point) => point.value));
  const claims12wAvg = average(initialClaims.slice(-12).map((point) => point.value));
  const claims4wVs12w = ((claims4wAvg - claims12wAvg) / claims12wAvg) * 100;

  const lfprCurrent = latestValue(laborForceParticipationRate, "LFPR");
  const lfpr6mAvg = average(laborForceParticipationRate.slice(-6).map((point) => point.value));

  const wageYoy = yoyFromLevels(averageHourlyEarnings);
  const sahmCurrent = latestValue(sahmRule, "Sahm Rule");
  const realPce3mChange = movingAveragePercentChange(realPce, 3);
  const housingStarts3mChange = movingAveragePercentChange(housingStarts, 3);
  const buildingPermits3mChange = movingAveragePercentChange(buildingPermits, 3);
  const stlfsi4Current = latestValue(stlfsi4, "STLFSI4");
  const stlfsi4FourWeekChange = difference(last(stlfsi4).value, last(stlfsi4, 4).value);
  const mortgage30Rate = latestValue(mortgage30, "30Y mortgage rate");
  const fhfaHpiYoy = yoyFromLevels(fhfaUsHpi);

  return {
    as_of: {
      inflation: latestDate(corePce, "Core PCE"),
      labor: latestDate(sahmRule, "Sahm Rule"),
      growth: latestDate(realPce, "Real PCE"),
      financial_conditions: latestDate(stlfsi4, "STLFSI4"),
      housing: latestDate(mortgage30, "Mortgage 30Y")
    },
    inputs: {
      inflation: {
        core_cpi_yoy: round(coreCpiYoy),
        core_cpi_trend_3m: coreCpiTrend3m,
        core_pce_yoy: round(corePceYoy),
        core_cpi_core_pce_alignment: coreAlignment
      },
      labor: {
        unemployment_gap_vs_12m_avg: round(unemploymentCurrent - unemployment12mAvg),
        claims_4w_vs_12w: round(claims4wVs12w),
        lfpr_gap_vs_6m_avg: round(lfprCurrent - lfpr6mAvg),
        wage_yoy: round(wageYoy),
        sahm_rule: round(sahmCurrent)
      },
      growth: {
        real_pce_3m_change: round(realPce3mChange),
        housing_starts_3m_change: round(housingStarts3mChange),
        building_permits_3m_change: round(buildingPermits3mChange)
      },
      financial_conditions: {
        fedfunds_rate: round(latestValue(fedFundsRate, "Fed funds rate")),
        stlfsi4_current: round(stlfsi4Current, 4),
        stlfsi4_4w_change: round(stlfsi4FourWeekChange, 4)
      },
      housing: {
        mortgage30_rate: round(mortgage30Rate),
        housing_starts_3m_change: round(housingStarts3mChange),
        building_permits_3m_change: round(buildingPermits3mChange),
        fhfa_hpi_yoy: round(fhfaHpiYoy)
      }
    },
    raw_series_metadata: {
      [SERIES_CATALOG.coreCpi.id]: {
        label: SERIES_CATALOG.coreCpi.label,
        last_date: latestDate(coreCpi, "Core CPI"),
        observation_date: latestDate(coreCpi, "Core CPI"),
        source: SERIES_CATALOG.coreCpi.source,
        frequency: SERIES_CATALOG.coreCpi.frequency
      },
      [SERIES_CATALOG.corePce.id]: {
        label: SERIES_CATALOG.corePce.label,
        last_date: latestDate(corePce, "Core PCE"),
        observation_date: latestDate(corePce, "Core PCE"),
        source: SERIES_CATALOG.corePce.source,
        frequency: SERIES_CATALOG.corePce.frequency
      },
      [SERIES_CATALOG.unemploymentRate.id]: {
        label: SERIES_CATALOG.unemploymentRate.label,
        last_date: latestDate(unemploymentRate, "Unemployment rate"),
        observation_date: latestDate(unemploymentRate, "Unemployment rate"),
        source: SERIES_CATALOG.unemploymentRate.source,
        frequency: SERIES_CATALOG.unemploymentRate.frequency
      },
      [SERIES_CATALOG.initialClaims.id]: {
        label: SERIES_CATALOG.initialClaims.label,
        last_date: latestDate(initialClaims, "Initial claims"),
        observation_date: latestDate(initialClaims, "Initial claims"),
        source: SERIES_CATALOG.initialClaims.source,
        frequency: SERIES_CATALOG.initialClaims.frequency
      },
      [SERIES_CATALOG.averageHourlyEarnings.id]: {
        label: SERIES_CATALOG.averageHourlyEarnings.label,
        last_date: latestDate(averageHourlyEarnings, "AHE"),
        observation_date: latestDate(averageHourlyEarnings, "AHE"),
        source: SERIES_CATALOG.averageHourlyEarnings.source,
        frequency: SERIES_CATALOG.averageHourlyEarnings.frequency
      },
      [SERIES_CATALOG.laborForceParticipationRate.id]: {
        label: SERIES_CATALOG.laborForceParticipationRate.label,
        last_date: latestDate(laborForceParticipationRate, "LFPR"),
        observation_date: latestDate(laborForceParticipationRate, "LFPR"),
        source: SERIES_CATALOG.laborForceParticipationRate.source,
        frequency: SERIES_CATALOG.laborForceParticipationRate.frequency
      },
      [SERIES_CATALOG.sahmRule.id]: {
        label: SERIES_CATALOG.sahmRule.label,
        last_date: latestDate(sahmRule, "Sahm"),
        observation_date: latestDate(sahmRule, "Sahm"),
        source: SERIES_CATALOG.sahmRule.source,
        frequency: SERIES_CATALOG.sahmRule.frequency
      },
      [SERIES_CATALOG.realPce.id]: {
        label: SERIES_CATALOG.realPce.label,
        last_date: latestDate(realPce, "Real PCE"),
        observation_date: latestDate(realPce, "Real PCE"),
        source: SERIES_CATALOG.realPce.source,
        frequency: SERIES_CATALOG.realPce.frequency
      },
      [SERIES_CATALOG.housingStarts.id]: {
        label: SERIES_CATALOG.housingStarts.label,
        last_date: latestDate(housingStarts, "Housing starts"),
        observation_date: latestDate(housingStarts, "Housing starts"),
        source: SERIES_CATALOG.housingStarts.source,
        frequency: SERIES_CATALOG.housingStarts.frequency
      },
      [SERIES_CATALOG.buildingPermits.id]: {
        label: SERIES_CATALOG.buildingPermits.label,
        last_date: latestDate(buildingPermits, "Permits"),
        observation_date: latestDate(buildingPermits, "Permits"),
        source: SERIES_CATALOG.buildingPermits.source,
        frequency: SERIES_CATALOG.buildingPermits.frequency
      },
      [SERIES_CATALOG.fedFundsRate.id]: {
        label: SERIES_CATALOG.fedFundsRate.label,
        last_date: latestDate(fedFundsRate, "Fed funds"),
        observation_date: latestDate(fedFundsRate, "Fed funds"),
        source: SERIES_CATALOG.fedFundsRate.source,
        frequency: SERIES_CATALOG.fedFundsRate.frequency
      },
      [SERIES_CATALOG.stlfsi4.id]: {
        label: SERIES_CATALOG.stlfsi4.label,
        last_date: latestDate(stlfsi4, "STLFSI4"),
        observation_date: latestDate(stlfsi4, "STLFSI4"),
        source: SERIES_CATALOG.stlfsi4.source,
        frequency: SERIES_CATALOG.stlfsi4.frequency
      },
      [SERIES_CATALOG.mortgage30.id]: {
        label: SERIES_CATALOG.mortgage30.label,
        last_date: latestDate(mortgage30, "Mortgage 30Y"),
        observation_date: latestDate(mortgage30, "Mortgage 30Y"),
        source: SERIES_CATALOG.mortgage30.source,
        frequency: SERIES_CATALOG.mortgage30.frequency
      },
      [SERIES_CATALOG.fhfaUsHpi.id]: {
        label: SERIES_CATALOG.fhfaUsHpi.label,
        last_date: latestDate(fhfaUsHpi, "FHFA HPI"),
        observation_date: latestDate(fhfaUsHpi, "FHFA HPI"),
        source: SERIES_CATALOG.fhfaUsHpi.source,
        frequency: SERIES_CATALOG.fhfaUsHpi.frequency
      }
    },
    derivation_notes: [
      "Core CPI 3M trend is derived from the latest 3 monthly YoY readings versus the prior 3 monthly YoY readings.",
      "Growth and housing 3M changes are computed as latest 3-month average versus prior 3-month average percent change on level series.",
      "FHFA HPI YoY uses monthly purchase-only FHFA HPI proxy from FRED, sourced from FHFA."
    ]
  };
}
