export interface ServerEnv {
  FRED_API_KEY?: string;
  BEA_API_KEY?: string;
  BLS_API_KEY?: string;
  FHFA_API_KEY?: string;
}

export function getServerEnv(): ServerEnv {
  return {
    FRED_API_KEY: process.env.FRED_API_KEY,
    BEA_API_KEY: process.env.BEA_API_KEY,
    BLS_API_KEY: process.env.BLS_API_KEY,
    FHFA_API_KEY: process.env.FHFA_API_KEY
  };
}
