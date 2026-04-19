/* global React, BandChip, FreshnessBadge, ConfidenceBadge */

function Masthead({ data }) {
  const s = data.heroSummary;
  const bandDotColor = `var(--health-${s.overallBand})`;

  return (
    <section className="masthead">
      <div className="masthead-kicker">
        <span className="dot" style={{ background: bandDotColor }} />
        <span>US Macro Health · Weekly Report</span>
        <span className="rule" />
        <span>{data.reportMeta.overallAsOfRange.earliest} → {data.reportMeta.overallAsOfRange.latest}</span>
      </div>

      <h1 className="masthead-headline" style={{ width: "515.312px", fontWeight: 500, textAlign: "left" }}>{s.headline}</h1>

      <p className="masthead-deck">{s.readerTakeaway}</p>

      <div className="masthead-byline">
        <ConfidenceBadge level={s.reportConfidence} />
        <span className="sep">·</span>
        <span>{s.confidenceNote}</span>
      </div>
    </section>
  );
}

function WeakestBand({ summary, weakestDim, onJump }) {
  return (
    <div className={`weakest-band band-${weakestDim.band}`}>
      <span className="weakest-kicker">Weakest Link</span>
      <div className="weakest-msg">
        <strong>{weakestDim.label}</strong> 分數 <strong className="mono">{weakestDim.score}</strong> · {summary.weakestDimensionNote}
      </div>
      <button className="weakest-cta" onClick={onJump}>
        View breakdown →
      </button>
    </div>
  );
}

Object.assign(window, { Masthead, WeakestBand });
