/* global React, BandChip, FreshnessBadge, TrendPill */

function TopAlerts({ alerts }) {
  return (
    <div className="top-alerts">
      {alerts.map((a) => (
        <div key={a.id} className="top-alert">
          <span className={`sev ${a.severity}`} />
          <div className="body">
            <strong>{a.label}</strong>
            <span>{a.message}</span>
          </div>
          <span className="cat">{a.category}</span>
        </div>
      ))}
    </div>
  );
}

function DimCard({ dim, rank, isOpen, isWeakest, onToggle }) {
  const pct = Math.max(0, Math.min(100, dim.score));
  return (
    <div
      className={`dim-card ${isOpen ? "is-open" : ""} ${isWeakest ? "is-weakest" : ""}`}
      onClick={onToggle}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle(); } }}
    >
      <span className="dim-rank mono">#{rank}</span>
      <div className="dim-label">{dim.label}</div>
      <div className="dim-goal">{dim.goal}</div>

      <div className="dim-score-row">
        <span className={`dim-score mono band-${dim.band}`}>{dim.score}</span>
        <span className="dim-score-max">/100</span>
      </div>

      <div className="dim-bar">
        <div className="dim-bar-fill" style={{ width: `${pct}%`, background: `var(--health-${dim.band})` }} />
      </div>

      <div className="dim-meta">
        <BandChip band={dim.band} />
        <TrendPill trend={dim.trend} />
        <FreshnessBadge status={dim.freshnessStatus} />
      </div>

      <div className="dim-foot">
        <span>as of <span className="date mono">{dim.asOfDate}</span></span>
        <span className="dim-expand-hint">{isOpen ? "HIDE ↑" : "DETAILS →"}</span>
      </div>
    </div>
  );
}

function DimDetail({ dim, onClose }) {
  const sorted = [...dim.ruleBreakdown].sort((a, b) => Math.abs(b.scoreDelta) - Math.abs(a.scoreDelta));
  return (
    <section className="dim-detail">
      <div className="detail-head">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4, flexWrap: "wrap" }}>
            <h3 className="detail-title">{dim.label}</h3>
            <BandChip band={dim.band} />
            <FreshnessBadge status={dim.freshnessStatus} />
            <TrendPill trend={dim.trend} />
          </div>
          <div className="detail-goal">{dim.goal}</div>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ textAlign: "right" }}>
            <div className="mono" style={{ fontSize: 10, color: "var(--ink-500)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Score</div>
            <div className="mono" style={{ fontSize: 28, fontWeight: 500, letterSpacing: "-0.02em", lineHeight: 1 }}>
              <span className={`band-${dim.band}`}>{dim.score}</span>
              <span style={{ color: "var(--ink-400)", fontSize: 14 }}> /100</span>
            </div>
          </div>
          <button className="detail-close" onClick={onClose}>CLOSE ✕</button>
        </div>
      </div>

      <div className="detail-body">
        <div className="detail-col">
          <h4>Scoring breakdown · 為什麼是這個分數？</h4>
          <div className="rule-list">
            {sorted.map((r) => (
              <div key={r.id} className="rule-row">
                <span className={`delta mono ${r.scoreDelta >= 0 ? "pos" : "neg"}`}>
                  {r.scoreDelta >= 0 ? "+" : ""}{r.scoreDelta}
                </span>
                <div>
                  <span className="kind-tag">{r.kind}</span>
                  <span className="reason">{r.reason}</span>
                  {r.matchedValue !== undefined && (
                    <span className="matched">matched · {r.matchedValue}</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {dim.confidenceNote && (
            <div className="note-block">
              <span className="note-label">Confidence note</span>
              {dim.confidenceNote}
            </div>
          )}
          {dim.dataQualityNote && (
            <div className="note-block">
              <span className="note-label">Data quality</span>
              {dim.dataQualityNote}
            </div>
          )}
        </div>

        <div className="detail-col">
          <h4>Key data series · 原始數據</h4>
          <table className="series-table">
            <thead>
              <tr><th>Series</th><th>Value</th><th>Change</th><th>Observed</th></tr>
            </thead>
            <tbody>
              {dim.keySeries.map((s) => (
                <tr key={s.seriesId}>
                  <td>
                    <div style={{ fontWeight: 500, color: "var(--ink-900)" }}>{s.label}</div>
                    <div className="sid">
                      <span className={`release-dot ${s.releaseStatus}`} />
                      {s.seriesId} · {s.source} · {s.frequency}
                    </div>
                  </td>
                  <td className="val">{s.value}</td>
                  <td className="delta">{s.delta}</td>
                  <td className="mono" style={{ fontSize: 11, color: "var(--ink-600)" }}>{s.observationDate}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="note-block" style={{ borderLeftColor: "var(--fresh-lagging)" }}>
            <span className="note-label">Release legend</span>
            <span style={{ display: "inline-flex", gap: 14, flexWrap: "wrap", fontFamily: "var(--font-mono)", fontSize: 11 }}>
              <span><span className="release-dot fresh" />fresh</span>
              <span><span className="release-dot delayed" />delayed</span>
              <span><span className="release-dot stale" />stale</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

Object.assign(window, { TopAlerts, DimCard, DimDetail });
