# Stale Series Decision Memo

## Scope

This memo focuses only on the three housing-related series currently still being treated as stale in the report engine:

- `HOUST`
- `PERMIT`
- `USSTHPI`

The goal is not to redesign the full scoring framework yet.

The goal is to decide:

1. whether these series are actually stale or just naturally lagged,
2. whether they are causing product-level interpretation problems,
3. what the MVP should do with them next.

## Executive View

Main conclusion:

- None of the three series currently looks like a `series mapping` bug.
- None of the three currently looks like a clear `fetch logic` bug.
- `HOUST` and `PERMIT` look mostly like `normal publication lag`, not a broken feed.
- `USSTHPI` also looks normal for its own quarterly cadence, but it is a poor fit for a near-current MVP housing health signal.

So the real issue is not "wrong data."

The real issue is:

- product timeliness,
- duplicated use of lagged housing series across both `Growth` and `Housing`,
- and score interpretation becoming too optimistic or too unstable when lagged housing data contributes positive points.

## Source Audit

## 1. HOUST

Series:

- `HOUST`
- New Privately-Owned Housing Units Started: Total Units

Current finding:

- FRED latest observation is `2026-01-01`
- FRED metadata last updated is `2026-03-12`
- Census New Residential Construction release page also shows the latest public report as `January 2026`, published on `March 12, 2026`
- Census release schedule indicates later months were not yet due as of the current report date

Interpretation:

- This is not a fetch bug
- This is not a series mapping issue
- This is not strong evidence of FRED lagging behind the source
- It is primarily `normal publication lag`

Classification:

- `FRED / source normal publication but observation older`

Product risk:

- Even if normal, it is still old enough that it should not dominate a near-current growth or housing read
- Positive starts data can make `Growth` and `Housing` look healthier than a more current activity read would justify

Recommendation:

- `keep but reduce weight in scoring`

Why:

- The series is still economically useful
- Direct-source fetch probably does not solve the main timeliness issue here
- The bigger problem is how much influence it has once it gets reused across multiple dimensions

## 2. PERMIT

Series:

- `PERMIT`
- New Privately-Owned Housing Units Authorized in Permit-Issuing Places: Total Units

Current finding:

- FRED latest observation is `2026-01-01`
- FRED metadata last updated is `2026-03-27`
- Census release schedule confirms monthly permit releases occur on a workday schedule and revised permits come later than the first release
- As of the audit date, January still appears to be the latest public national observation in the relevant release path

Interpretation:

- This is not a fetch bug
- This is not a mapping bug
- This does not currently look like a serious FRED-versus-source timing failure
- It is mostly `normal publication lag`

Classification:

- `FRED / source normal publication but observation older`

Product risk:

- It is duplicated across both `Growth` and `Housing`
- It does not currently add much in the live report because its score contribution is `0`
- But structurally it still increases the share of lagged housing data inside two dimensions

Recommendation:

- `keep but reduce weight in scoring`

Why:

- It remains useful as a forward-looking housing activity signal
- But because it is lagged and duplicated, it should be a supporting input rather than a strong driver

## 3. USSTHPI

Series:

- `USSTHPI`
- All-Transactions House Price Index for the United States

Current finding:

- FRED latest observation is `2025-10-01`
- FRED metadata last updated is `2026-02-24`
- FHFA quarterly release for `2025 Q4` was published on `February 24, 2026`
- FHFA also publishes monthly HPI products, so the source institution has fresher national house-price information than this quarterly FRED series

Interpretation:

- This is not a fetch bug
- This is not a mapping bug
- This is not primarily a broken source update
- It is a structural cadence mismatch: the chosen series is too low-frequency for the MVP's near-current housing interpretation

Classification:

- `candidate for direct-source replacement`
- also `candidate for fresher proxy`

Recommendation:

- `replace with a fresher proxy series`

Why:

- The current quarterly all-transactions national index is too slow for this MVP
- A monthly FHFA national HPI proxy is a better fit for product timeliness
- If needed later, this can move to direct FHFA fetch instead of relying on the quarterly FRED series

## Product Treatment Decisions

### Recommended action by series

| Series | Recommended action |
|---|---|
| `HOUST` | `keep but reduce weight in scoring` |
| `PERMIT` | `keep but reduce weight in scoring` |
| `USSTHPI` | `replace with a fresher proxy series` |

## Which should remain in MVP

Keep in MVP:

- `HOUST`
- `PERMIT`

Reason:

- They are still economically meaningful
- They are not obviously wrong
- But they should be treated as lower-timeliness supporting evidence, not dominant current-condition signals

Keep only temporarily or replace soon:

- `USSTHPI`

Reason:

- Its quarterly cadence makes it the weakest fit for this MVP's housing module

## Which should move to direct source later

High-priority direct-source candidate later:

- `USSTHPI` replacement path via FHFA monthly national HPI data

Lower-priority direct-source candidate:

- `HOUST`
- `PERMIT`

Reason:

- Direct source likely improves robustness and release control
- But it may not materially improve timeliness if the source itself has not published a newer observation yet

## Which should consider a proxy

Strongest proxy candidate:

- `USSTHPI`

Suggested direction:

- use a monthly FHFA national HPI series instead of the current quarterly all-transactions series

## Growth / Housing Dependence Review

Current live report values:

- `Growth final_score = 81`
- `Housing final_score = 69`

## Growth analysis

Current Growth score components are roughly:

- base: `70`
- Real PCE: `+5`
- Housing Starts: `+3`
- Building Permits: `0`
- overlay: `+3`

Important point:

- The overlay is partly supported by housing-sensitive activity
- `HOUST` and `PERMIT` are both lagged inputs

If stale or lagged housing support were removed:

- Growth would likely fall from about `81` to around `75`
- It would still look decent because Real PCE is positive
- But it would no longer look as broadly strong

Conclusion:

- `Growth` is likely somewhat **too optimistic**
- not because Real PCE is wrong
- but because old housing-sensitive support is making the dimension look broader and stronger than it really is

## Housing analysis

Current Housing score components are roughly:

- base: `70`
- Mortgage rate: `-12`
- Housing Starts: `+7`
- Building Permits: `0`
- FHFA HPI: `+4`

Key issue:

- the positive support comes from lagged housing activity / price data
- the freshest housing-related input is actually the mortgage rate, which is restrictive

If stale housing support were neutralized:

- Housing would move from about `69` toward the high `50s`
- that shifts the read from `neutral` closer to `weak`

Conclusion:

- `Housing` currently looks materially **too optimistic**
- stale housing data is likely cushioning the score too much

## Does stale housing data over-dominate Growth / Housing?

Yes, especially in `Housing`.

Summary:

- `Growth`: mildly to moderately overstated
- `Housing`: meaningfully overstated

## Proposed Stale-Aware Scoring Policy

This is a policy design only.

Do not implement yet until product agrees.

### Policy draft

1. If one key series is stale:
   - keep score unchanged
   - lower confidence only

2. If multiple key series are stale:
   - lower confidence
   - allow a mild score penalty, for example `-3` to `-5`

3. If stale series are supporting the score rather than dragging it down:
   - reduce trust in the positive contribution
   - consider neutralizing part of that contribution before adding a penalty

4. If a core series is stale and materially dominates the dimension:
   - mark the dimension as `unreliable`
   - do not trust the dimension headline at face value

5. If a lagged series is merely within expected publication timing:
   - no penalty
   - confidence note only

## MVP Decision

### HOUST

- Keep in MVP
- Reduce weight later
- Do not prioritize direct-source migration yet

### PERMIT

- Keep in MVP
- Reduce weight later
- Do not prioritize direct-source migration yet

### USSTHPI

- Keep only as a temporary placeholder if needed
- Best medium-term move is to replace with a fresher monthly FHFA-based proxy
- Strong candidate for later direct-source integration

## Final Recommendation

Recommended next product move:

1. Do not treat `HOUST` and `PERMIT` as broken feeds
2. Treat them as valid but low-timeliness supporting signals
3. Reduce their future score influence, especially in `Growth`
4. Replace `USSTHPI` with a fresher monthly housing-price proxy when you are ready to change inputs
5. Before changing data sources broadly, first apply a stale-aware scoring policy so lagged housing inputs cannot overstate dimension strength

## Sources reviewed

- FRED series pages and API metadata
- U.S. Census New Residential Construction current release page
- U.S. Census Building Permits Survey release schedule
- FHFA quarterly HPI release and FHFA HPI release schedule references
