export type ReportPipelineStage = "request" | "fetch" | "metrics" | "scoring" | "summary" | "unknown";

export class ReportGenerationError extends Error {
  readonly code: string;
  readonly stage: ReportPipelineStage;
  readonly statusCode: number;
  readonly hint?: string;
  readonly details?: Record<string, unknown>;

  constructor(options: {
    code: string;
    message: string;
    stage: ReportPipelineStage;
    statusCode?: number;
    hint?: string;
    details?: Record<string, unknown>;
    cause?: unknown;
  }) {
    super(options.message, { cause: options.cause });
    this.name = "ReportGenerationError";
    this.code = options.code;
    this.stage = options.stage;
    this.statusCode = options.statusCode ?? 500;
    this.hint = options.hint;
    this.details = options.details;
  }
}

export function normalizeReportError(error: unknown): ReportGenerationError {
  if (error instanceof ReportGenerationError) {
    return error;
  }

  if (error instanceof Error) {
    return new ReportGenerationError({
      code: "unexpected_report_error",
      message: error.message,
      stage: "unknown",
      statusCode: 500,
      cause: error
    });
  }

  return new ReportGenerationError({
    code: "unknown_report_error",
    message: "Unknown error",
    stage: "unknown",
    statusCode: 500,
    details: {
      received_type: typeof error
    }
  });
}
