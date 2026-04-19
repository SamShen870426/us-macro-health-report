# Metadata-Aware Freshness Engine Design

## Goal

Improve report credibility without changing scoring rules or fully replacing data sources.

This design upgrades freshness and confidence handling for these five series first:

- `PCEPILFE`
- `PCEC96`
- `HOUST`
- `PERMIT`
- `USSTHPI`

## Why this change was needed

The previous freshness logic relied too heavily on the latest observation date itself.

That caused an important product problem:

- a series could look "old" because its latest observation belongs to an older month or quarter
- but the source may have been updated recently and still be behaving normally for its release cycle

Example:

- `PCEPILFE` latest observation date can be `2026-02-01`
- but FRED metadata may show `last_updated` on `2026-04-09`

That is not the same thing as a broken or stale series.

## Concepts now separated

For metadata-aware series, the engine now distinguishes:

- `observation_date`
  The month or quarter the latest value belongs to.
- `source_last_updated`
  The latest update timestamp reported by the source metadata.
- `expected_release_lag_days`
  A heuristic estimate of normal publication lag for this series.
- `release_status`
  One of:
  - `fresh`
  - `expected_lag`
  - `delayed`
  - `stale`

## Current rule logic

For the five metadata-aware series, release timing is evaluated using:

1. Series frequency
2. Observation age
3. FRED `last_updated` metadata
4. Expected release lag profile

The current heuristic profiles are:

- `PCEPILFE`: monthly, expected lag `45` days
- `PCEC96`: monthly, expected lag `45` days
- `HOUST`: monthly, expected lag `25` days
- `PERMIT`: monthly, expected lag `25` days
- `USSTHPI`: quarterly, expected lag `60` days

Supporting logic also includes:

- `recent_update_window_days`
- `delayed_grace_days`

These allow the engine to avoid treating a recently refreshed source as stale just because the observation period itself is older.

## Release status interpretation

### `fresh`

Use when the latest observation is current enough relative to the series frequency.

### `expected_lag`

Use when the latest observation is older, but still inside the normal release window, or the source was updated recently enough that the lag still looks normal.

Important:

- `expected_lag` is **not** a data quality failure
- it should not be treated the same as `stale`

### `delayed`

Use when the source appears behind its expected release window, but not enough yet to call it clearly stale.

### `stale`

Use when the source is materially behind its expected release window.

## Current classification of the five audited series

### Normal publication lag

These currently look like normal lag, not a bug:

- `PCEPILFE`
- `PCEC96`

Why:

- observation dates are older
- but FRED `last_updated` is recent
- release timing still looks consistent with normal macro publication cadence

Current classification:

- `release_status = expected_lag`

### Actual delay / likely stale

These currently look like real release-timing problems from the product perspective:

- `HOUST`
- `PERMIT`
- `USSTHPI`

Why:

- latest observation date is materially behind
- FRED metadata `last_updated` is not recent enough to justify the gap
- they fall outside the expected release window under the current heuristic

Current classification:

- `HOUST`: `stale`
- `PERMIT`: `stale`
- `USSTHPI`: `stale`

## Product impact

This engine improves the report in four ways:

1. `stale` no longer means "observation month looks old"
2. dimension confidence is now based on release timing quality, not just raw observation age
3. alerts wording is more accurate
4. report confidence becomes more defensible for analyst-facing use

## What changed in outputs

Each metadata-aware series now exposes richer freshness fields:

- `observation_date`
- `observation_age_days`
- `source_last_updated`
- `source_update_age_days`
- `expected_release_lag_days`
- `release_status`
- `metadata_aware`
- `reason`

Dimension-level outputs now remain conservative:

- `expected_lag` does not automatically drag a dimension into stale territory
- `delayed` and `stale` still reduce confidence and trigger wording changes

## What this does not change

This change does **not**:

- replace the scoring framework
- alter scoring thresholds
- add new macro indicators
- fully switch away from FRED

## Future direct-source replacement candidates

These are the best current candidates for later direct-source replacement:

### High priority

- `USSTHPI`

Reason:

- quarterly cadence is slow for product interpretation
- national FHFA index may still be valid structurally, but it is a weak fit for near-current housing condition monitoring

### Medium priority

- `HOUST`
- `PERMIT`

Reason:

- they matter a lot for growth and housing dimensions
- if FRED-hosted observations remain materially behind, direct Census/HUD workflow may become worth it

### Lower priority for now

- `PCEPILFE`
- `PCEC96`

Reason:

- current evidence suggests normal publication lag, not obvious source failure

## Current recommendation

Do not replace all sources yet.

Recommended order:

1. Keep the metadata-aware freshness engine
2. Continue monitoring whether `HOUST`, `PERMIT`, and `USSTHPI` remain structurally delayed
3. Only then decide whether to add direct-source replacement for those specific series

## Professional assessment

From an analyst perspective, this is a materially better output layer than the old age-only freshness model.

Why:

- it reduces false "stale" flags for normal macro release cadence
- it isolates the series that are genuinely problematic for current-condition reporting
- it makes confidence language more honest without throwing away the existing scoring engine
