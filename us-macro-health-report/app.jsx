/* global React, ReactDOM, REPORT_DATA, Masthead, WeakestBand, TopAlerts, DimCard, DimDetail, DiagStrip, AppendixAlerts */
const { useState, useEffect, useRef } = React;

function App() {
  const data = REPORT_DATA;
  const [openDim, setOpenDim] = useState(null);
  const dimSectionRef = useRef(null);

  // Rank dimensions by score ascending (weakest first visually? keep original order, but mark weakest)
  const dims = data.dimensions;
  const weakest = dims.reduce((min, d) => (d.score < min.score ? d : min), dims[0]);

  const openDimension = dims.find((d) => d.id === openDim);

  const jumpToWeakest = () => {
    setOpenDim(weakest.id);
    setTimeout(() => {
      const el = document.getElementById(`dim-${weakest.id}`);
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 24;
        window.scrollTo({ top: y, behavior: "smooth" });
      }
    }, 60);
  };

  return (
    <div className="page">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">M</div>
          <span><strong>Macro Health</strong> · US Economy</span>
        </div>
        <div className="topbar-meta">
          <span>Generated <span style={{ color: "var(--ink-800)" }}>
            {data.reportMeta.generatedAt.replace("T", " ").replace("Z", "").slice(0, 16)} UTC
          </span></span>
          <span className="pill sample">{data.reportMeta.mode.toUpperCase()}</span>
          <span className="pill">v{data.reportMeta.schemaVersion}</span>
        </div>
      </header>

      {/* 1. Editorial headline + interpretation */}
      <Masthead data={data} />

      {/* 2. Weakest link — unmissable band */}
      <WeakestBand summary={data.heroSummary} weakestDim={weakest} onJump={jumpToWeakest} />

      {/* 3. Priority alerts — 3 items, tight */}
      <div className="section-title">
        <h2>What to watch</h2>
        <span className="sub">priority · top {data.alerts.topAlerts.length}</span>
      </div>
      <TopAlerts alerts={data.alerts.topAlerts} />

      {/* 4. Five dimensions */}
      <div className="section-title" ref={dimSectionRef}>
        <h2>Five dimensions</h2>
        <span className="sub">點擊卡片展開計分細節 · weakest-link dominant</span>
      </div>
      <div className="dim-row">
        {dims.map((d, i) => (
          <div id={`dim-${d.id}`} key={d.id}>
            <DimCard
              dim={d}
              rank={i + 1}
              isOpen={openDim === d.id}
              isWeakest={d.id === weakest.id}
              onToggle={() => setOpenDim(openDim === d.id ? null : d.id)}
            />
          </div>
        ))}
      </div>

      {openDimension && (
        <DimDetail dim={openDimension} onClose={() => setOpenDim(null)} />
      )}

      {/* 5. Diagnostics summary strip (collapsible) */}
      <DiagStrip diag={data.diagnostics} meta={data.reportMeta} heroSummary={data.heroSummary} />

      {/* Appendix: full alert list */}
      <AppendixAlerts alerts={data.alerts.alertsFull} />

      <div className="footnote">
        This dashboard is a macro-health scorecard, not a market-timing signal. Scores are derived from public data releases (BLS, BEA, Fed, Census, Treasury, S&amp;P, NAR, Freddie Mac). Confidence and freshness caveats are surfaced above; treat any single score as a starting point for inquiry, not a conclusion.
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
