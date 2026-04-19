import { getServerEnv } from "@/lib/data/env";

export function getBeaClientConfig() {
  const env = getServerEnv();

  return {
    apiKey: env.BEA_API_KEY,
    baseUrl: "https://apps.bea.gov/api/data"
  };
}
