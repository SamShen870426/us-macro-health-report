"use client";

import { useMemo, useState } from "react";

import type { DashboardAlert, ReportDashboardViewModel } from "@/lib/report/ui-model";

import styles from "./report-dashboard.module.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

function bandColor(band: ReportDashboardViewModel["heroSummary"]["overallBand"]) {
  switch (band) {
    case "healthy":
      return "#3c6e91";
    case "neutral":
      return "#6b6b63";
    case "weak":
      return "#b8722a";
    case "fragile":
      return "#b03a2a";
    default:
      return "#1a1a17";
  }
}

function bandBackground(band: ReportDashboardViewModel["heroSummary"]["overallBand"]) {
  switch (band) {
    case "healthy":
      return { color: "#3c6e91", background: "#ebf1f6" };
    case "neutral":
      return { color: "#6b6b63", background: "#efeee9" };
    case "weak":
      return { color: "#b8722a", background: "#f7eedf" };
    case "fragile":
      return { color: "#b03a2a", background: "#f7e5e1" };
    default:
      return { color: "#1a1a17", background: "#ffffff" };
  }
}

function releaseDotColor(status: string) {
  switch (status) {
    case "fresh":
      return "#52886a";
    case "expected_lag":
    case "delayed":
      return "#8b7b4a";
    case "stale":
      return "#6c5483";
    default:
      return "#9a9a90";
  }
}

function formatDate(dateString: string | null) {
  if (!dateString) {
    return "n/a";
  }

  return dateString;
}

function formatDateTime(dateString: string) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  const formatter = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC"
  });

  return `${formatter.format(date)} UTC`;
}

function interpretationLabel(mode: ReportDashboardViewModel["heroSummary"]["overallInterpretationMode"]) {
  switch (mode) {
    case "weakest_link_dominant":
      return "weakest-link dominant";
    case "low_confidence_neutral":
      return "low-confidence neutral";
    default:
      return mode.replaceAll("_", " ");
  }
}

function rangeLabel(model: ReportDashboardViewModel) {
  const { earliest, latest } = model.reportMeta.overallAsOfRange;
  if (earliest && latest) {
    return `${earliest} → ${latest}`;
  }

  return model.reportMeta.mode === "sample" ? "sample scenario" : formatDateTime(model.reportMeta.generatedAt);
}

function severityClass(severity: DashboardAlert["severity"]) {
  if (severity === "error") {
    return styles.sevError;
  }

  if (severity === "warning") {
    return styles.sevWarning;
  }

  return styles.sevInfo;
}

function trendClass(trend: string) {
  if (trend === "improving") {
    return styles.trendImproving;
  }

  if (trend === "deteriorating") {
    return styles.trendDeteriorating;
  }

  return "";
}

function trendIcon(trend: string) {
  if (trend === "improving") {
    return "↗";
  }

  if (trend === "deteriorating") {
    return "↘";
  }

  return "→";
}

function confidenceClass(level: ReportDashboardViewModel["heroSummary"]["reportConfidence"]) {
  if (level === "high") {
    return styles.confidenceHigh;
  }

  if (level === "medium") {
    return styles.confidenceMedium;
  }

  return styles.confidenceLow;
}

function freshnessColor(status: ReportDashboardViewModel["diagnostics"]["overallFreshness"]) {
  if (status === "fresh") {
    return "#52886a";
  }

  if (status === "lagging") {
    return "#8b7b4a";
  }

  return "#6c5483";
}

export function ReportDashboard({ model }: { model: ReportDashboardViewModel }) {
  const [openDimensionId, setOpenDimensionId] = useState<string | null>(model.weakestDimensionId ?? null);
  const [diagnosticsOpen, setDiagnosticsOpen] = useState(false);
  const [appendixOpen, setAppendixOpen] = useState(false);
  const [alertFilter, setAlertFilter] = useState<"all" | "scoring" | "dimension" | "freshness">("all");

  const weakestDimension = model.dimensions.find((dimension) => dimension.id === model.weakestDimensionId) ?? model.dimensions[0];
  const openDimension = model.dimensions.find((dimension) => dimension.id === openDimensionId) ?? null;

  const filteredAlerts = useMemo(() => {
    if (alertFilter === "all") {
      return model.alerts.alertsFull;
    }

    return model.alerts.alertsFull.filter((alert) => alert.category === alertFilter);
  }, [alertFilter, model.alerts.alertsFull]);

  const weakestTone = weakestDimension ? bandBackground(weakestDimension.band) : bandBackground(model.heroSummary.overallBand);

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.topbar}>
          <div className={cx(styles.brand, styles.mono)}>
            <span className={styles.brandDot} />
            <span>{model.reportMeta.reportName}</span>
          </div>
          <div className={cx(styles.topbarMeta, styles.mono)}>
            <span>{rangeLabel(model)}</span>
            <span className={cx(styles.pill, model.reportMeta.mode === "sample" && styles.pillSample)}>
              {model.reportMeta.mode.toUpperCase()}
            </span>
            <span className={styles.pill}>v{model.reportMeta.schemaVersion}</span>
          </div>
        </header>

        <section className={styles.masthead}>
          <div className={cx(styles.mastheadKicker, styles.mono)}>
            <span className={styles.kickerDot} style={{ background: bandColor(model.heroSummary.overallBand) }} />
            <span>US Macro Health · Weekly Report</span>
            <span className={styles.rule} />
            <span>{rangeLabel(model)}</span>
          </div>

          <h1 className={styles.mastheadHeadline}>{model.heroSummary.headline}</h1>
          <p className={styles.mastheadDeck}>{model.heroSummary.readerTakeaway}</p>

          <div className={styles.mastheadByline}>
            <span className={cx(styles.confidenceBadge, confidenceClass(model.heroSummary.reportConfidence), styles.mono)}>
              <span className={styles.confidencePip}>
                <span />
                <span />
                <span />
              </span>
              confidence · {model.heroSummary.reportConfidence}
            </span>
            <span className={styles.sep}>·</span>
            <span>{model.heroSummary.confidenceNote}</span>
          </div>
        </section>

        {weakestDimension ? (
          <section
            className={styles.weakestBand}
            style={{
              background: weakestTone.background,
              border: `1px solid ${weakestTone.color}55`,
              borderLeft: `3px solid ${weakestTone.color}`
            }}
          >
            <span className={cx(styles.weakestKicker, styles.mono)} style={{ color: weakestTone.color }}>
              Weakest Link
            </span>
            <div className={styles.weakestMsg}>
              <strong>{weakestDimension.label}</strong> 分數 <strong className={styles.mono}>{weakestDimension.score}</strong>
              {" · "}
              {model.heroSummary.weakestDimensionNote ?? `${weakestDimension.label} is currently the weakest dimension.`}
            </div>
            <button className={cx(styles.weakestCta, styles.mono)} onClick={() => setOpenDimensionId(weakestDimension.id)} type="button">
              View breakdown →
            </button>
          </section>
        ) : null}

        <section>
          <div className={styles.sectionTitle}>
            <h2>What to watch</h2>
            <span className={cx(styles.sectionSub, styles.mono)}>priority · top {model.alerts.topAlerts.length}</span>
          </div>

          <div className={styles.topAlerts}>
            {model.alerts.topAlerts.map((alert) => (
              <div className={styles.topAlert} key={alert.id}>
                <span className={cx(styles.sev, severityClass(alert.severity))} />
                <div className={styles.topAlertBody}>
                  <strong>{alert.label}</strong>
                  {alert.message ? <span>{alert.message}</span> : null}
                </div>
                <span className={cx(styles.cat, styles.mono)}>{alert.category}</span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className={styles.sectionTitle}>
            <h2>Five dimensions</h2>
            <span className={cx(styles.sectionSub, styles.mono)}>
              點擊卡片展開計分細節 · {interpretationLabel(model.heroSummary.overallInterpretationMode)}
            </span>
          </div>

          <div className={styles.dimRow}>
            {model.dimensions.map((dimension, index) => {
              const tone = bandBackground(dimension.band);
              const isOpen = dimension.id === openDimensionId;
              const isWeakest = dimension.id === model.weakestDimensionId;

              return (
                <button
                  className={cx(styles.dimCard, isOpen && styles.dimCardOpen, isWeakest && styles.dimCardWeakest)}
                  key={dimension.id}
                  onClick={() => setOpenDimensionId(isOpen ? null : dimension.id)}
                  type="button"
                >
                  <span className={cx(styles.dimRank, styles.mono)}>#{index + 1}</span>
                  <div className={styles.dimLabel}>{dimension.label}</div>
                  <div className={styles.dimGoal}>{dimension.goal}</div>

                  <div className={styles.dimScoreRow}>
                    <span className={cx(styles.dimScore, styles.mono)} style={{ color: tone.color }}>
                      {dimension.score}
                    </span>
                    <span className={cx(styles.dimScoreMax, styles.mono)}>/100</span>
                  </div>

                  <div className={styles.dimBar}>
                    <div className={styles.dimBarFill} style={{ width: `${Math.max(0, Math.min(100, dimension.score))}%`, background: tone.color }} />
                  </div>

                  <div className={styles.dimMeta}>
                    <span className={cx(styles.bandChip, styles.mono)} style={{ color: tone.color, background: tone.background }}>
                      <span className={styles.chipDot} />
                      {dimension.band}
                    </span>
                    <span className={cx(styles.trendPill, styles.mono, trendClass(dimension.trend))}>
                      <span>{trendIcon(dimension.trend)}</span>
                      {dimension.trend}
                    </span>
                    {dimension.freshnessStatus !== "fresh" ? (
                      <span
                        className={cx(
                          styles.freshBadge,
                          styles.mono,
                          dimension.freshnessStatus === "lagging" && styles.freshLagging,
                          dimension.freshnessStatus === "stale" && styles.freshStale
                        )}
                      >
                        {dimension.freshnessStatus}
                      </span>
                    ) : null}
                  </div>

                  <div className={styles.dimFoot}>
                    <span>
                      as of <span className={cx(styles.date, styles.mono)}>{formatDate(dimension.asOfDate)}</span>
                    </span>
                    <span className={cx(styles.dimExpandHint, styles.mono)}>{isOpen ? "HIDE ↑" : "DETAILS →"}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {openDimension ? (
            <section className={styles.detail}>
              <div className={styles.detailHead}>
                <div>
                  <div className={styles.detailHeadline}>
                    <h3 className={styles.detailTitle}>{openDimension.label}</h3>
                    <span
                      className={cx(styles.bandChip, styles.mono)}
                      style={{
                        color: bandBackground(openDimension.band).color,
                        background: bandBackground(openDimension.band).background
                      }}
                    >
                      <span className={styles.chipDot} />
                      {openDimension.band}
                    </span>
                    {openDimension.freshnessStatus !== "fresh" ? (
                      <span
                        className={cx(
                          styles.freshBadge,
                          styles.mono,
                          openDimension.freshnessStatus === "lagging" && styles.freshLagging,
                          openDimension.freshnessStatus === "stale" && styles.freshStale
                        )}
                      >
                        {openDimension.freshnessStatus}
                      </span>
                    ) : null}
                    <span className={cx(styles.trendPill, styles.mono, trendClass(openDimension.trend))}>
                      <span>{trendIcon(openDimension.trend)}</span>
                      {openDimension.trend}
                    </span>
                  </div>
                  <div className={styles.detailGoal}>{openDimension.goal}</div>
                </div>

                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div style={{ textAlign: "right" }}>
                    <div className={cx(styles.mono)} style={{ fontSize: 10, color: "#76766d", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                      Score
                    </div>
                    <div className={cx(styles.mono)} style={{ fontSize: 28, fontWeight: 500, letterSpacing: "-0.02em", lineHeight: 1 }}>
                      <span style={{ color: bandColor(openDimension.band) }}>{openDimension.score}</span>
                      <span style={{ color: "#9a9a90", fontSize: 14 }}> /100</span>
                    </div>
                  </div>
                  <button className={cx(styles.detailClose, styles.mono)} onClick={() => setOpenDimensionId(null)} type="button">
                    CLOSE ✕
                  </button>
                </div>
              </div>

              <div className={styles.detailBody}>
                <div className={styles.detailCol}>
                  <h4 className={styles.mono}>Scoring breakdown · 為什麼是這個分數？</h4>
                  <div className={styles.ruleList}>
                    {[...openDimension.ruleBreakdown]
                      .sort((left, right) => Math.abs(right.scoreDelta) - Math.abs(left.scoreDelta))
                      .map((rule) => (
                        <div className={styles.ruleRow} key={rule.id}>
                          <span className={cx(styles.delta, styles.mono, rule.scoreDelta >= 0 ? styles.deltaPos : styles.deltaNeg)}>
                            {rule.scoreDelta >= 0 ? "+" : ""}
                            {rule.scoreDelta}
                          </span>
                          <div>
                            <span className={cx(styles.kindTag, styles.mono)}>{rule.kind}</span>
                            <span className={styles.reason}>{rule.reason}</span>
                            {rule.matchedValue !== undefined ? (
                              <span className={cx(styles.matched, styles.mono)}>matched · {String(rule.matchedValue)}</span>
                            ) : null}
                          </div>
                        </div>
                      ))}
                  </div>

                  {openDimension.confidenceNote ? (
                    <div className={styles.noteBlock}>
                      <span className={cx(styles.noteLabel, styles.mono)}>Confidence note</span>
                      {openDimension.confidenceNote}
                    </div>
                  ) : null}

                  {openDimension.dataQualityNote ? (
                    <div className={styles.noteBlock}>
                      <span className={cx(styles.noteLabel, styles.mono)}>Data quality</span>
                      {openDimension.dataQualityNote}
                    </div>
                  ) : null}
                </div>

                <div className={styles.detailCol}>
                  <h4 className={styles.mono}>Key data series · 發布與時效</h4>

                  {openDimension.keySeries.length > 0 ? (
                    <>
                      <table className={styles.seriesTable}>
                        <thead>
                          <tr>
                            <th className={styles.mono}>Series</th>
                            <th className={styles.mono}>Source</th>
                            <th className={styles.mono}>Release</th>
                            <th className={styles.mono}>Observed</th>
                          </tr>
                        </thead>
                        <tbody>
                          {openDimension.keySeries.map((series) => (
                            <tr key={series.seriesId}>
                              <td>
                                <div className={styles.seriesLabel}>{series.label}</div>
                                <div className={cx(styles.sid, styles.mono)}>{series.seriesId}</div>
                              </td>
                              <td className={styles.seriesMuted}>
                                {series.source}
                                <div className={cx(styles.sid, styles.mono)}>{series.frequency}</div>
                              </td>
                              <td className={styles.seriesMuted}>
                                <span className={styles.releaseDot} style={{ background: releaseDotColor(series.releaseStatus) }} />
                                <span className={cx(styles.mono)}>{series.releaseStatus}</span>
                                <div className={styles.sid}>{series.reason}</div>
                              </td>
                              <td className={cx(styles.seriesMuted, styles.mono)}>
                                {series.observationDate}
                                <div className={styles.sid}>
                                  updated {series.sourceLastUpdated ?? "unknown"}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {openDimension.keySeries.every((series) => series.valueDisplay === null && series.deltaDisplay === null) ? (
                        <div className={styles.noteBlock}>
                          <span className={cx(styles.noteLabel, styles.mono)}>Current payload gap</span>
                          Key series display values and deltas are not yet shipped in `/api/report`, so this table currently shows release timing and source metadata only.
                        </div>
                      ) : null}
                    </>
                  ) : (
                    <div className={styles.emptyState}>No key series metadata is available for this dimension yet.</div>
                  )}
                </div>
              </div>
            </section>
          ) : null}
        </section>

        <section className={styles.diagStrip}>
          <button className={styles.diagStripHead} onClick={() => setDiagnosticsOpen((open) => !open)} type="button">
            <span className={cx(styles.diagStripLabel, styles.mono)}>Report Diagnostics</span>
            <div className={styles.diagInline}>
              <span>
                <span className={cx(styles.diagKey, styles.mono)}>Freshness</span>
                <span className={cx(styles.diagValue, styles.mono)} style={{ color: freshnessColor(model.diagnostics.overallFreshness) }}>
                  {model.diagnostics.overallFreshness}
                </span>
              </span>
              <span>
                <span className={cx(styles.diagKey, styles.mono)}>Alignment</span>
                <span className={cx(styles.diagValue, styles.mono)}>{model.diagnostics.temporalAlignmentStatus}</span>
              </span>
              <span>
                <span className={cx(styles.diagKey, styles.mono)}>Confidence</span>
                <span className={cx(styles.diagValue, styles.mono)}>{model.heroSummary.reportConfidence}</span>
              </span>
              <span>
                <span className={cx(styles.diagKey, styles.mono)}>Warnings</span>
                <span className={cx(styles.diagValue, styles.mono)}>{model.diagnostics.warnings.length}</span>
              </span>
              <span>
                <span className={cx(styles.diagKey, styles.mono)}>Mode</span>
                <span className={cx(styles.diagValue, styles.mono)}>{model.reportMeta.mode}</span>
              </span>
            </div>
            <span className={cx(styles.diagChev, styles.mono)}>{diagnosticsOpen ? "HIDE ▲" : "EXPAND ▼"}</span>
          </button>

          {diagnosticsOpen ? (
            <div className={styles.diagStripBody}>
              <div className={styles.diagBlock}>
                <h4 className={styles.mono}>System warnings</h4>
                {model.diagnostics.warnings.length > 0 ? (
                  model.diagnostics.warnings.map((warning) => (
                    <div
                      className={cx(
                        styles.warningBlock,
                        warning.severity === "error" && styles.warningError,
                        warning.severity === "warning" && styles.warningWarning
                      )}
                      key={warning.code}
                    >
                      <span className={cx(styles.warningCode, styles.mono)}>{warning.code}</span>
                      <div className={styles.warningTitle}>{warning.title}</div>
                      <div>{warning.message}</div>
                    </div>
                  ))
                ) : (
                  <div className={styles.emptyState}>No active system warnings.</div>
                )}
              </div>

              <div className={styles.diagBlock}>
                <h4 className={styles.mono}>Scoring logic</h4>
                {model.diagnostics.derivationNotes.length > 0 ? (
                  <ul className={styles.diagList}>
                    {model.diagnostics.derivationNotes.map((note, index) => (
                      <li key={`${note}-${index}`}>{note}</li>
                    ))}
                  </ul>
                ) : (
                  <div className={styles.emptyState}>No additional derivation notes are exposed in this mode.</div>
                )}
              </div>

              <div className={styles.diagBlock}>
                <h4 className={styles.mono}>Data sources</h4>
                {model.diagnostics.sourceNotes.length > 0 ? (
                  model.diagnostics.sourceNotes.map((note, index) => {
                    const [code, ...rest] = note.split(" — ");
                    return (
                      <div className={styles.diagSource} key={`${note}-${index}`}>
                        <code className={cx(styles.sourceCode, styles.mono)}>{code}</code>
                        {rest.length > 0 ? rest.join(" — ") : ""}
                      </div>
                    );
                  })
                ) : (
                  <div className={styles.emptyState}>No source annotations are exposed in this mode.</div>
                )}
              </div>
            </div>
          ) : null}
        </section>

        <section className={styles.appendix}>
          <button className={cx(styles.appendixToggle, styles.mono)} onClick={() => setAppendixOpen((open) => !open)} type="button">
            <span>Full Alert List</span>
            <span className={styles.appendixMeta}>{model.alerts.alertsFull.length} items</span>
            <span className={styles.appendixChev}>{appendixOpen ? "▲" : "▼"}</span>
          </button>

          {appendixOpen ? (
            <div className={styles.appendixBody}>
              <div className={styles.filterBar} role="tablist">
                {(["all", "scoring", "dimension", "freshness"] as const).map((category) => (
                  <button
                    className={cx(styles.filterButton, alertFilter === category && styles.filterButtonOn, styles.mono)}
                    key={category}
                    onClick={() => setAlertFilter(category)}
                    type="button"
                  >
                    {category}
                    {category !== "all" ? (
                      <span style={{ opacity: 0.5, marginLeft: 4 }}>
                        ({model.alerts.alertsFull.filter((alert) => alert.category === category).length})
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>

              {filteredAlerts.map((alert) => (
                <div className={styles.alertRow} key={alert.id}>
                  <span className={cx(styles.catTag, styles.mono)}>{alert.category}</span>
                  <span>
                    <span className={styles.sevDot} style={{ background: bandColor(alert.severity === "error" ? "fragile" : alert.severity === "warning" ? "weak" : "neutral") }} />
                    <strong style={{ color: "#1a1a17", fontWeight: 500 }}>{alert.label}</strong>
                    {alert.message ? <span style={{ color: "#57574f" }}> — {alert.message}</span> : null}
                  </span>
                  <span className={cx(styles.mono)} style={{ fontSize: 10, color: "#76766d", textTransform: "uppercase" }}>
                    {alert.severity}
                  </span>
                </div>
              ))}
            </div>
          ) : null}
        </section>

        <div className={styles.footnote}>
          This dashboard is a macro-health scorecard, not a market-timing signal. Read the aggregate score together with the weakest dimension,
          freshness constraints, and report confidence before drawing conclusions.
        </div>
      </div>
    </main>
  );
}
