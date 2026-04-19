import type { SeriesCatalogItem } from "@/types/report";

export const SERIES_CATALOG: Record<string, SeriesCatalogItem> = {
  coreCpi: {
    id: "CPILFESL",
    label: "Core CPI",
    source: "FRED/BLS",
    frequency: "monthly",
    units: "index"
  },
  corePce: {
    id: "PCEPILFE",
    label: "Core PCE Price Index",
    source: "FRED/BEA",
    frequency: "monthly",
    units: "index"
  },
  unemploymentRate: {
    id: "UNRATE",
    label: "Unemployment Rate",
    source: "FRED/BLS",
    frequency: "monthly",
    units: "percent"
  },
  initialClaims: {
    id: "ICSA",
    label: "Initial Claims",
    source: "FRED",
    frequency: "weekly",
    units: "count"
  },
  averageHourlyEarnings: {
    id: "CES0500000003",
    label: "Average Hourly Earnings of All Employees, Total Private",
    source: "FRED/BLS",
    frequency: "monthly",
    units: "usd_per_hour"
  },
  laborForceParticipationRate: {
    id: "CIVPART",
    label: "Labor Force Participation Rate",
    source: "FRED/BLS",
    frequency: "monthly",
    units: "percent"
  },
  sahmRule: {
    id: "SAHMREALTIME",
    label: "Real-time Sahm Rule Recession Indicator",
    source: "FRED",
    frequency: "monthly",
    units: "pp"
  },
  realPce: {
    id: "PCEC96",
    label: "Real Personal Consumption Expenditures",
    source: "FRED/BEA",
    frequency: "monthly",
    units: "billions_chained_2017_dollars"
  },
  housingStarts: {
    id: "HOUST",
    label: "Housing Starts",
    source: "FRED/Census/HUD",
    frequency: "monthly",
    units: "thousands_saar"
  },
  buildingPermits: {
    id: "PERMIT",
    label: "Building Permits",
    source: "FRED/Census/HUD",
    frequency: "monthly",
    units: "thousands_saar"
  },
  fedFundsRate: {
    id: "DFF",
    label: "Effective Federal Funds Rate",
    source: "FRED/FRB",
    frequency: "daily",
    units: "percent"
  },
  stlfsi4: {
    id: "STLFSI4",
    label: "St. Louis Fed Financial Stress Index",
    source: "FRED",
    frequency: "weekly",
    units: "index"
  },
  mortgage30: {
    id: "MORTGAGE30US",
    label: "30-Year Fixed Rate Mortgage Average",
    source: "FRED/Freddie Mac",
    frequency: "weekly",
    units: "percent"
  },
  fhfaUsHpi: {
    id: "HPIPONM226S",
    label: "Purchase Only House Price Index for the United States",
    source: "FRED/FHFA",
    frequency: "monthly",
    units: "index"
  }
};
