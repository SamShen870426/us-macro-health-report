import { generateMacroHealthReport } from "@/lib/report/generate-report";
import { normalizeReportError } from "@/lib/report/errors";
import { mapReportPayloadToDashboardModel } from "@/lib/report/ui-model";
import type { ReportMode } from "@/types/report";

import { ReportDashboard } from "./report-dashboard";

export default async function ReportPage({
  searchParams
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const params = await searchParams;
  const mode: ReportMode = params.mode === "sample" ? "sample" : "live";

  try {
    const payload = await generateMacroHealthReport({ mode });
    const model = mapReportPayloadToDashboardModel(payload);

    return <ReportDashboard model={model} />;
  } catch (error) {
    const normalizedError = normalizeReportError(error);

    return (
      <main style={{ fontFamily: "ui-sans-serif, system-ui, sans-serif", padding: 32 }}>
        <h1>Report Preview Unavailable</h1>
        <p>{normalizedError.message}</p>
        <p>
          Stage: <strong>{normalizedError.stage}</strong>
        </p>
      </main>
    );
  }
}
