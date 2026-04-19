/* global React */

function BandChip({ band }) {
  const labels = { healthy: "HEALTHY", neutral: "NEUTRAL", weak: "WEAK", fragile: "FRAGILE" };
  return (
    <span className={`band-chip bandbg-${band}`}>
      <span className="dot" />
      {labels[band]}
    </span>
  );
}

function FreshnessBadge({ status }) {
  if (!status || status === "fresh") return null;
  return (
    <span className={`fresh-badge ${status}`}>
      <svg width="9" height="9" viewBox="0 0 12 12" fill="none" aria-hidden>
        <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1" strokeDasharray="2 1.5" />
        <path d="M6 3.5V6L7.5 7.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
      {status.toUpperCase()}
    </span>
  );
}

function ConfidenceBadge({ level }) {
  return (
    <span className={`conf-badge ${level}`}>
      <span className="pip"><span /><span /><span /></span>
      confidence · {level}
    </span>
  );
}

function TrendPill({ trend }) {
  const icon = trend === "improving" ? "↗" : trend === "deteriorating" ? "↘" : "→";
  return (
    <span className={`trend-pill ${trend}`}>
      <span>{icon}</span>{trend}
    </span>
  );
}

Object.assign(window, { BandChip, FreshnessBadge, ConfidenceBadge, TrendPill });
