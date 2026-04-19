import { getServerEnv } from "@/lib/data/env";

export function getBlsClientConfig() {
  const env = getServerEnv();

  return {
    apiKey: env.BLS_API_KEY,
    baseUrl: "https://api.bls.gov/publicAPI/v2/timeseries/data"
  };
}
