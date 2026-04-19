import { NextRequest, NextResponse } from "next/server";

import { generateMacroHealthReport } from "@/lib/report/generate-report";
import { normalizeReportError, ReportGenerationError } from "@/lib/report/errors";
import type { ReportApiErrorResponse, ReportApiSuccessResponse, ReportMode } from "@/types/report";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const modeParam = request.nextUrl.searchParams.get("mode") ?? "live";
  const mode: ReportMode | null = modeParam === "sample" || modeParam === "live" ? modeParam : null;

  if (!mode) {
    const response: ReportApiErrorResponse = {
      ok: false,
      error: {
        code: "invalid_mode",
        stage: "request",
        message: `Invalid mode "${modeParam}". Expected "live" or "sample".`,
        hint: "Use /api/report or /api/report?mode=sample"
      }
    };

    return NextResponse.json(response, { status: 400 });
  }

  try {
    const payload = await generateMacroHealthReport({
      mode
    });

    const response: ReportApiSuccessResponse = {
      ok: true,
      payload
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    const normalizedError = normalizeReportError(error);
    const response: ReportApiErrorResponse = {
      ok: false,
      error: {
        code: normalizedError.code,
        stage: normalizedError.stage,
        message: normalizedError.message,
        hint: normalizedError.hint,
        details: normalizedError.details
      }
    };

    return NextResponse.json(response, { status: normalizedError.statusCode });
  }
}
