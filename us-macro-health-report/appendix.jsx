/* global React */
const { useState: useStateAppendix } = React;

function DiagStrip({ diag, meta, heroSummary }) {
  const [open, setOpen] = useStateAppendix(false);
  const freshColor = diag.overallFreshness === "fresh" ? "var(--fresh-fresh)" :
                     diag.overallFreshness === "lagging" ? "var(--fresh-lagging)" : "var(--fresh-stale)";
  return (
    <div className={`diag-strip ${open ? "is-open" : ""}`}>
      <div className="diag-strip-head" onClick={() => setOpen(!open)} role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(!open); } }}>
        <span className="diag-strip-label">Report Diagnostics</span>
        <div className="diag-inline">
          <span>
            <span className="k">Freshness</span>
            <span className="v" style={{ color: freshColor }}>{diag.overallFreshness}</span>
          </span>
          <span>
            <span className="k">Alignment</span>
            <span className="v">{diag.temporalAlignmentStatus}</span>
          </span>
          <span>
            <span className="k">Confidence</span>
            <span className="v">{heroSummary.reportConfidence}</span>
          </span>
          <span>
            <span className="k">Warnings</span>
            <span className="v">{diag.warnings.length}</span>
          </span>
          <span>
            <span className="k">Mode</span>
            <span className="v">{meta.mode}</span>
          </span>
        </div>
        <span className="diag-chev mono">{open ? "HIDE ▲" : "EXPAND ▼"}</span>
      </div>
      {open && (
        <div className="diag-strip-body">
          <div className="diag-warnings">
            <h4>System warnings</h4>
            {diag.warnings.map((w) => (
              <div key={w.code} className={`warning-block ${w.severity}`}>
                <span className="code">{w.code}</span>
                <div className="title">{w.title}</div>
                <div>{w.message}</div>
              </div>
            ))}
          </div>
          <div className="diag-derivation">
            <h4>Scoring logic</h4>
            <ul>
              {diag.derivationNotes.map((n, i) => <li key={i}>{n}</li>)}
            </ul>
          </div>
          <div className="diag-sources">
            <h4>Data sources</h4>
            {diag.sourceNotes.map((n, i) => {
              const [code, ...rest] = n.split(" — ");
              return <div key={i} style={{ marginBottom: 4 }}><code>{code}</code>{rest.length ? ` ${rest.join(" — ")}` : ""}</div>;
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function AppendixAlerts({ alerts }) {
  const [open, setOpen] = useStateAppendix(false);
  const [filter, setFilter] = useStateAppendix("all");
  const cats = ["all", "scoring", "dimension", "freshness"];
  const filtered = filter === "all" ? alerts : alerts.filter((a) => a.category === filter);

  return (
    <div className={`appendix ${open ? "is-open" : ""}`}>
      <button className="appendix-toggle" onClick={() => setOpen(!open)}>
        <span>Full Alert List</span>
        <span className="mono" style={{ color: "var(--ink-400)", fontWeight: 400, letterSpacing: 0 }}>
          {alerts.length} items
        </span>
        <span className="chev">▼</span>
      </button>
      {open && (
        <div className="appendix-body">
          <div className="filter-bar" role="tablist">
            {cats.map((c) => (
              <button key={c} className={filter === c ? "on" : ""} onClick={() => setFilter(c)}>
                {c}
                {c !== "all" && <span style={{ opacity: 0.5, marginLeft: 4 }}>
                  ({alerts.filter((a) => a.category === c).length})
                </span>}
              </button>
            ))}
          </div>
          {filtered.map((a) => (
            <div key={a.id} className="alert-row">
              <span className="cat-tag">{a.category}</span>
              <span>
                <span className={`sev-dot sev-${a.severity}`} />
                <strong style={{ color: "var(--ink-900)", fontWeight: 500 }}>{a.label}</strong>
                <span style={{ color: "var(--ink-600)" }}> — {a.message}</span>
              </span>
              <span className="mono" style={{ fontSize: 10, color: "var(--ink-500)", textTransform: "uppercase" }}>
                {a.severity}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

Object.assign(window, { DiagStrip, AppendixAlerts });
