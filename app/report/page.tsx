import Link from "next/link";

import { generateMacroHealthReport } from "@/lib/report/generate-report";
import { normalizeReportError } from "@/lib/report/errors";
import type { MacroHealthReportPayload, ReportMode } from "@/types/report";

function bandColor(band: MacroHealthReportPayload["report"]["overall"]["band"]) {
  switch (band) {
    case "healthy":
      return "#1f7a3d";
    case "neutral":
      return "#8a6a00";
    case "weak":
      return "#b25a00";
    case "fragile":
      return "#a32020";
    default:
      return "#333333";
  }
}

function DimensionCard({ label, score, band, goal }: { label: string; score: number; band: string; goal: string }) {
  return (
    <section
      style={{
        border: "1px solid #d9d9d9",
        borderRadius: 16,
        padding: 18,
        background: "#ffffff"
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}>
        <h2 style={{ margin: 0, fontSize: 20 }}>{label}</h2>
        <strong style={{ color: bandColor(band as MacroHealthReportPayload["report"]["overall"]["band"]) }}>{score}</strong>
      </div>
      <p style={{ margin: "10px 0 0", color: "#555", lineHeight: 1.5 }}>{goal}</p>
      <div style={{ marginTop: 12, fontSize: 13, color: "#666", textTransform: "capitalize" }}>{band}</div>
    </section>
  );
}

function RuleList({
  title,
  items
}: {
  title: string;
  items: Array<{ id: string; reason: string; score_delta: number; matched_value?: string | number }>;
}) {
  return (
    <section style={{ border: "1px solid #e4e4e4", borderRadius: 16, padding: 18, background: "#fff" }}>
      <h3 style={{ marginTop: 0 }}>{title}</h3>
      {items.length === 0 ? (
        <p style={{ marginBottom: 0, color: "#666" }}>No triggered items.</p>
      ) : (
        <ul style={{ margin: 0, paddingLeft: 18, color: "#333" }}>
          {items.map((item) => (
            <li key={item.id} style={{ marginBottom: 10 }}>
              <strong>{item.score_delta >= 0 ? `+${item.score_delta}` : item.score_delta}</strong> {item.reason}
              {item.matched_value !== undefined ? (
                <span style={{ color: "#666" }}> (matched: {String(item.matched_value)})</span>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function ReportPage({
  searchParams
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const params = await searchParams;
  const mode: ReportMode = params.mode === "sample" ? "sample" : "live";

  try {
    const payload = await generateMacroHealthReport({ mode });
    const dimensionList = Object.values(payload.report.dimension_scores);

    return (
      <main
        style={{
          fontFamily: "Georgia, 'Times New Roman', serif",
          background: "linear-gradient(180deg, #f5f0e8 0%, #f8f8f6 100%)",
          minHeight: "100vh",
          padding: "32px 20px 60px",
          color: "#1f1f1f"
        }}
      >
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <header style={{ marginBottom: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
              <div>
                <p style={{ margin: 0, fontSize: 13, letterSpacing: 1.2, textTransform: "uppercase", color: "#7a6b57" }}>
                  Macro & Housing Health Check
                </p>
                <h1 style={{ margin: "8px 0 12px", fontSize: 42, lineHeight: 1.1 }}>MVP Report Preview</h1>
                <p style={{ margin: 0, maxWidth: 760, color: "#5a5a5a", lineHeight: 1.6 }}>{payload.summary.headline}</p>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <Link
                  href="/report"
                  style={{ padding: "10px 14px", borderRadius: 999, border: "1px solid #b9ac97", textDecoration: "none", color: "#3f352a" }}
                >
                  Live
                </Link>
                <Link
                  href="/report?mode=sample"
                  style={{ padding: "10px 14px", borderRadius: 999, border: "1px solid #b9ac97", textDecoration: "none", color: "#3f352a" }}
                >
                  Sample
                </Link>
                <Link
                  href="/api/report"
                  style={{ padding: "10px 14px", borderRadius: 999, background: "#2e5a88", color: "#fff", textDecoration: "none" }}
                >
                  API JSON
                </Link>
              </div>
            </div>
          </header>

          <section
            style={{
              display: "grid",
              gridTemplateColumns: "1.4fr 1fr 1fr",
              gap: 16,
              marginBottom: 24
            }}
          >
            <div style={{ borderRadius: 22, padding: 24, background: "#13293d", color: "#f5f7fa" }}>
              <div style={{ fontSize: 14, opacity: 0.8, textTransform: "uppercase", letterSpacing: 1 }}>Overall Score</div>
              <div style={{ fontSize: 64, lineHeight: 1, marginTop: 14 }}>{payload.report.overall.final_score}</div>
              <div style={{ marginTop: 10, fontSize: 18, textTransform: "capitalize" }}>{payload.report.overall.band}</div>
              <div style={{ marginTop: 18, color: "#c9d4de", lineHeight: 1.6 }}>
                {payload.summary.strongest_dimension}
                <br />
                {payload.summary.weakest_dimension}
              </div>
            </div>

            <div style={{ borderRadius: 22, padding: 24, background: "#fffdf7", border: "1px solid #e7dccb" }}>
              <h2 style={{ marginTop: 0, fontSize: 18 }}>Alerts</h2>
              {payload.report.alerts.length === 0 ? (
                <p style={{ marginBottom: 0, color: "#555" }}>No current top alerts.</p>
              ) : (
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {payload.report.alerts.map((alert) => (
                    <li key={alert.id} style={{ marginBottom: 10 }}>
                      {alert.label}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div style={{ borderRadius: 22, padding: 24, background: "#fff", border: "1px solid #e3e3e3" }}>
              <h2 style={{ marginTop: 0, fontSize: 18 }}>Diagnostics</h2>
              <p style={{ margin: "0 0 10px", color: "#555" }}>
                Freshness: <strong style={{ textTransform: "capitalize" }}>{payload.diagnostics.freshness.overall_status}</strong>
              </p>
              <p style={{ margin: "0 0 10px", color: "#555" }}>
                Stages: {payload.diagnostics.stages_completed.join(" -> ")}
              </p>
              <p style={{ margin: 0, color: "#555" }}>Mode: {payload.data_mode}</p>
            </div>
          </section>

          <section
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
              marginBottom: 28
            }}
          >
            {dimensionList.map((dimension) => (
              <DimensionCard
                key={dimension.id}
                label={dimension.label}
                score={dimension.final_score}
                band={dimension.band}
                goal={dimension.goal}
              />
            ))}
          </section>

          <section style={{ marginBottom: 28 }}>
            <h2 style={{ marginBottom: 12 }}>Data Freshness</h2>
            <div style={{ overflowX: "auto", border: "1px solid #e4e4e4", borderRadius: 18, background: "#fff" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f7f4ee", textAlign: "left" }}>
                    <th style={{ padding: 14 }}>Series</th>
                    <th style={{ padding: 14 }}>Source</th>
                    <th style={{ padding: 14 }}>Last Date</th>
                    <th style={{ padding: 14 }}>Age</th>
                    <th style={{ padding: 14 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payload.diagnostics.freshness.series.map((item) => (
                    <tr key={item.series_id} style={{ borderTop: "1px solid #efefef" }}>
                      <td style={{ padding: 14 }}>{item.label}</td>
                      <td style={{ padding: 14 }}>{item.source}</td>
                      <td style={{ padding: 14 }}>{item.last_date}</td>
                      <td style={{ padding: 14 }}>{item.age_days} days</td>
                      <td style={{ padding: 14, textTransform: "capitalize" }}>{item.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
            {dimensionList.map((dimension) => (
              <article key={dimension.id} style={{ display: "grid", gap: 16 }}>
                <RuleList title={`${dimension.label} Rules`} items={dimension.triggered_rules} />
                <RuleList title={`${dimension.label} Overlays`} items={dimension.overlay_adjustments} />
              </article>
            ))}
          </section>
        </div>
      </main>
    );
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
