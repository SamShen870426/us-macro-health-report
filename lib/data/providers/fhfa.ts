import { getServerEnv } from "@/lib/data/env";

export function getFhfaClientConfig() {
  const env = getServerEnv();

  return {
    apiKey: env.FHFA_API_KEY,
    baseUrl: "https://www.fhfa.gov/data/hpi"
  };
}
