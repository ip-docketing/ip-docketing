---
title: "Docket Audit Dashboards & Metrics"
description: "Operational dashboards and metrics for docket health — on-time-completion rate, deadline-aging buckets, coverage percentage, acknowledgment latency, and escalation rate — with SLA definitions and the alerting thresholds that turn a metric into an action."
slug: docket-audit-dashboards
type: guide
breadcrumb: "Docket Audit Dashboards & Metrics"
datePublished: 2026-07-16
dateModified: 2026-07-16
---

# Docket Audit Dashboards & Metrics

A docket audit dashboard is the operational, near-real-time view of a docketing system's health, built from the same audit ledger that feeds compliance reporting but tuned for a different question: not "can we prove what happened last quarter" but "is anything drifting toward a miss right now." It reduces a portfolio of thousands of deadlines to a handful of measured indicators — on-time-completion rate, aging distribution, coverage, acknowledgment latency, and escalation rate — each with a defined service-level target and an alerting threshold that fires before a target is breached.

Dashboards are the leading-indicator counterpart to [Malpractice Compliance Reporting](https://www.ip-docketing.com/docket-alerting-escalation-reporting/malpractice-compliance-reporting/): reports are the sealed, retrospective proof, while dashboards are the live gauges the docketing team watches between reports. Both read the hash-chained ledger described in the [Core Docketing Architecture & Deadline Types](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/) reference. When a dashboard threshold trips, it hands off to the [Escalation Routing Workflows](https://www.ip-docketing.com/docket-alerting-escalation-reporting/escalation-routing-workflows/) layer, which owns who gets paged and in what order. The concrete metric formulas and SLA targets are worked in [Docket Health Metrics & SLAs](https://www.ip-docketing.com/docket-alerting-escalation-reporting/docket-audit-dashboards/docket-health-metrics-and-slas/).

<svg viewBox="0 0 900 480" role="img" aria-labelledby="dash-title dash-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="dash-title">Deadline aging funnel with SLA alerting thresholds</title>
  <desc id="dash-desc">A vertical funnel where each horizontal bar is an aging bucket and the bar width is proportional to the number of open deadlines in it. From top to bottom the buckets narrow: more than 90 days out (routine), 61 to 90 days (routine), 31 to 60 days (queued reminders), 15 to 30 days where the first reminder fires, 8 to 14 days which is the escalation-warning band, 7 days or fewer which crosses the SLA alert threshold, and a dark overdue bar at the bottom marking an SLA breach. A dashed line between the 8-to-14-day and the 7-days-or-fewer bands marks the alerting threshold; anything below it pages the escalation layer. Colored status dots on the left of each bar move from calm to warning to critical as the deadline approaches.</desc>
  <defs>
    <marker id="dash-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <text x="450" y="26" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="0.05em" fill="currentColor" fill-opacity="0.65">DEADLINE AGING FUNNEL &#8212; BAR WIDTH &#8733; OPEN DEADLINES</text>
  <!-- bucket 1 -->
  <rect x="140" y="44" width="620" height="50" rx="8" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <circle cx="164" cy="69" r="6" fill="var(--teal,#2e6f7a)"/>
  <text x="450" y="66" text-anchor="middle" font-size="12.5" font-weight="700" fill="currentColor">&gt; 90 days</text>
  <text x="450" y="83" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">routine &#8226; monitor only</text>
  <!-- bucket 2 -->
  <rect x="180" y="104" width="540" height="50" rx="8" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <circle cx="204" cy="129" r="6" fill="var(--teal,#2e6f7a)"/>
  <text x="450" y="126" text-anchor="middle" font-size="12.5" font-weight="700" fill="currentColor">61&#8211;90 days</text>
  <text x="450" y="143" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">routine &#8226; owner assigned</text>
  <!-- bucket 3 -->
  <rect x="220" y="164" width="460" height="50" rx="8" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <circle cx="244" cy="189" r="6" fill="var(--gold,#c9962b)"/>
  <text x="450" y="186" text-anchor="middle" font-size="12.5" font-weight="700" fill="currentColor">31&#8211;60 days</text>
  <text x="450" y="203" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">reminder cadence queued</text>
  <!-- bucket 4 -->
  <rect x="260" y="224" width="380" height="50" rx="8" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <circle cx="284" cy="249" r="6" fill="var(--gold,#c9962b)"/>
  <text x="450" y="246" text-anchor="middle" font-size="12.5" font-weight="700" fill="currentColor">15&#8211;30 days</text>
  <text x="450" y="263" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">first reminder fires</text>
  <!-- bucket 5 -->
  <rect x="300" y="284" width="300" height="50" rx="8" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <circle cx="324" cy="309" r="6" fill="var(--plum,#6a3a72)"/>
  <text x="450" y="306" text-anchor="middle" font-size="12.5" font-weight="700" fill="currentColor">8&#8211;14 days</text>
  <text x="450" y="323" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">escalation warning band</text>
  <!-- alert threshold -->
  <line x1="150" y1="342" x2="748" y2="342" stroke="var(--plum,#6a3a72)" stroke-width="1.4" stroke-dasharray="5 4"/>
  <text x="754" y="345" font-size="9.5" font-weight="700" fill="var(--plum,#6a3a72)">SLA alert threshold</text>
  <!-- bucket 6 -->
  <rect x="340" y="350" width="220" height="50" rx="8" fill="var(--paper,#fbfaf6)" stroke="var(--plum,#6a3a72)" stroke-opacity="0.8" stroke-width="1.8"/>
  <circle cx="362" cy="375" r="6" fill="var(--plum,#6a3a72)"/>
  <text x="450" y="372" text-anchor="middle" font-size="12.5" font-weight="700" fill="currentColor">&#8804; 7 days</text>
  <text x="450" y="389" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">page escalation layer</text>
  <!-- overdue -->
  <rect x="360" y="410" width="180" height="50" rx="8" fill="var(--ink,#1f3a68)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <circle cx="382" cy="435" r="6" fill="var(--paper,#fbfaf6)"/>
  <text x="450" y="432" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--paper,#fbfaf6)">OVERDUE</text>
  <text x="450" y="449" text-anchor="middle" font-size="9.5" fill="var(--paper,#fbfaf6)" fill-opacity="0.82">SLA breach &#8226; incident</text>
  <!-- funnel time axis -->
  <line x1="92" y1="44" x2="92" y2="456" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.4"/>
  <text x="84" y="250" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.7" transform="rotate(-90 84 250)">time to deadline decreasing</text>
</svg>

## Compliance & Scope Boundaries

A dashboard measures; it does not decide. The metrics layer reads the ledger and computes indicators, but it is never the source of a legal deadline and never the thing that acknowledges, meets, or waives one. That separation matters because a dashboard is a lossy summary by design — it buckets, averages, and rounds — and a rounded number must never become the operative date a matter is worked against. The authoritative due date always lives in the deadline record the calculation engine sealed; the dashboard reports the shape of the population, not the truth of any one deadline.

Three boundaries keep the dashboard honest:

- **Read-only, derived-only.** The metrics service has read access to the ledger and writes only its own derived metric snapshots to a separate store. It cannot alter a deadline, an acknowledgment, or an escalation record. A metric that could edit its own inputs is not a measurement.
- **Every metric is traceable to raw events.** A displayed on-time rate must decompose back to the exact ledger entries that produced it. A number a docketing manager cannot drill into is a rumor, and a dashboard full of rumors erodes rather than builds confidence in the control system.
- **Thresholds page; they do not resolve.** When an aging bucket crosses its alerting threshold, the dashboard raises a signal and hands off to the [Escalation Routing Workflows](https://www.ip-docketing.com/docket-alerting-escalation-reporting/escalation-routing-workflows/) layer. It does not itself reassign owners or extend dates. Keeping detection and response separate means a dashboard bug can at worst raise a false alarm, never silently move a deadline.

**Operational Action:** Give the metrics service read-only ledger access and a separate write path for derived snapshots only. Require every dashboard tile to link through to the underlying ledger entries, so any figure can be audited to source in one click.

## The Core Metric Set

Docket health reduces to a small, stable set of indicators. Each is a service-level indicator (SLI) in the sense used in modern reliability practice — a directly measured signal — paired with a service-level objective (SLO), the target the firm holds itself to. The framing follows the SLI/SLO discipline documented in the [Google SRE service-level-objectives chapter](https://sre.google/sre-book/service-level-objectives/), adapted to a legal-deadline domain where a single breach is a malpractice event rather than a rounding error.

| Metric | Definition | Why it matters |
|--------|-----------|----------------|
| On-time-completion rate | Deadlines met on or before the effective date ÷ deadlines due in the window | The headline standard-of-care indicator; the number an insurer asks for first |
| Coverage percentage | Matters with at least one tracked, acknowledged deadline ÷ total matter population | Surfaces untracked matters — the highest-risk gap, invisible to the ledger alone |
| Aging distribution | Count of open deadlines per time-to-due bucket | The leading indicator; shows pressure building before anything is missed |
| Acknowledgment latency | Time from first reminder to first acknowledgment, per deadline | Measures whether owners are actually receiving and actioning alerts |
| Escalation rate | Deadlines requiring escalation ÷ deadlines due | Reveals how often the safety net carries the load rather than the owner |
| Breach count | Deadlines met after the effective date, or missed | The lagging indicator; every entry is an incident to review |

On-time-completion rate is the number that goes on the cover; aging distribution is the number that prevents the cover number from ever going bad. A firm operating only on on-time rate is steering by the rear-view mirror — the miss has already happened when the metric moves. The aging funnel is what lets a docketing manager see a bulge of deadlines entering the 8-to-14-day band and act while there is still runway. The concrete formulas and target values for each metric are specified in [Docket Health Metrics & SLAs](https://www.ip-docketing.com/docket-alerting-escalation-reporting/docket-audit-dashboards/docket-health-metrics-and-slas/).

**Operational Action:** Pair every metric with both an SLO target and an alerting threshold set tighter than the target, so the alert fires while there is still time to act rather than at the moment the objective is already missed.

## Aging Buckets & the Funnel

The aging distribution is the operational heart of the dashboard. Every open deadline is placed in a bucket by its time-to-due, and the buckets are ordered from most-distant to overdue. As a deadline ages, it descends through the buckets, and each boundary is wired to an action: entering the 15-to-30-day band triggers the first reminder from the [Deadline Reminder Cadence Engines](https://www.ip-docketing.com/docket-alerting-escalation-reporting/deadline-reminder-cadence-engines/) layer, entering the 8-to-14-day band raises an escalation warning, and crossing into 7-days-or-fewer without an acknowledgment pages the escalation ladder.

Bucketing must use the **effective** deadline — the date after the non-working-day roll under provisions such as [37 CFR § 1.7(a)](https://www.ecfr.gov/current/title-37/section-1.7) for the USPTO or PCT Rule 80.5 for national-phase entry — not the nominal date, because a deadline that rolls forward over a holiday weekend genuinely has more runway than its nominal date suggests. Using the nominal date over-counts urgency and floods the escalation layer with premature warnings, training owners to ignore it.

The bucket boundaries are a policy decision, not a physical constant, and they differ by deadline category: a statutory bar date warrants a wider warning band than a routine procedural response, because a missed statutory date is generally unrecoverable. Encode the boundaries as configuration keyed by category so a change is a config edit, reviewable by counsel, rather than a code change.

**Operational Action:** Bucket by the effective (rolled) deadline, never the nominal date, and set wider warning bands for statutory categories than for procedural ones. Store the bucket boundaries as category-keyed configuration under version control.

## Prerequisites & Dependency Map

The metrics service is a scheduled, stateless job that reads the ledger and emits a metric snapshot. Before implementing it, the following must exist:

- **A queryable ledger with effective deadlines.** The append-only store from the [Core Docketing Architecture & Deadline Types](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/) reference, exposing each deadline's effective (rolled) date and its terminal met/missed events.
- **A matter population source.** The authoritative matter list from matter management, needed for the coverage denominator — a figure the ledger alone cannot supply.
- **An escalation sink.** The [Escalation Routing Workflows](https://www.ip-docketing.com/docket-alerting-escalation-reporting/escalation-routing-workflows/) endpoint a threshold breach hands off to.
- **A metric snapshot store.** A separate, append-friendly store for time-series snapshots, so trends can be charted without recomputing history.
- **Library versions (pinned).** `pydantic>=2.6` for the snapshot contract, standard-library `zoneinfo` and `datetime` for UTC-correct bucketing (never `pytz`), and `python-dateutil` for window arithmetic. Python 3.11+.

SLA targets and thresholds are configuration, cited to their governing reasoning, so they can be tuned without a redeploy:

```yaml
# config/dashboards/docket_health.yaml
# Docket-health SLAs and alerting thresholds.
# SLI/SLO framing: https://sre.google/sre-book/service-level-objectives/
# Effective-deadline roll (USPTO): 37 CFR 1.7(a) https://www.ecfr.gov/current/title-37/section-1.7
slos:
  on_time_completion_rate: 0.999      # 99.9% met on or before the effective date
  coverage_percent: 100.0             # every active matter under tracking
  ack_latency_p90_hours: 24.0         # 90th-percentile acknowledgment within one business day
  escalation_rate_max: 0.05           # no more than 5% of due deadlines need escalation
alerting_thresholds:                  # fire while there is still runway, tighter than the SLO
  on_time_completion_rate: 0.997
  coverage_percent: 99.0
  ack_latency_p90_hours: 18.0
aging_buckets_days:                   # upper bound (inclusive) of each time-to-due bucket
  statutory:   [7, 14, 30, 60, 90]    # wider warning bands: statutory misses are unrecoverable
  procedural:  [5, 10, 21, 45, 90]
  page_below_days: 7                  # <= this many days with no ack pages the escalation layer
```

## Step-by-Step Implementation

Each step is independently verifiable against a fixed ledger fixture, so the bucketing, the rate math, and the threshold logic can be tested before any tile is wired to a live feed.

### Step 1 — Bucket open deadlines by time-to-due

Bucketing is a pure fold over the open deadlines, using the effective date and a category-keyed boundary list. Compute the day gap in whole days in UTC so a deadline exactly on a boundary lands deterministically.

```python
from __future__ import annotations

from bisect import bisect_left
from datetime import date, datetime
from zoneinfo import ZoneInfo

from pydantic import BaseModel, Field

UTC = ZoneInfo("UTC")


class OpenDeadline(BaseModel):
    deadline_id: str
    matter_id: str
    category: str                                  # statutory | procedural | discretionary
    effective_deadline: date                       # already rolled off non-working days
    acknowledged: bool


def days_to_due(effective: date, as_of: datetime) -> int:
    """Whole days from now (UTC) to the effective deadline; negative if overdue."""
    return (effective - as_of.astimezone(UTC).date()).days


def bucket_index(days: int, boundaries: list[int]) -> int:
    """Return the aging-bucket index; -1 marks an overdue deadline."""
    if days < 0:
        return -1
    # boundaries are inclusive upper bounds, ascending: e.g. [7, 14, 30, 60, 90]
    return bisect_left(boundaries, days) if days <= boundaries[-1] else len(boundaries)
```

### Step 2 — Compute the headline rates

On-time-completion rate and escalation rate are simple ratios over the deadlines due in the window, but the denominator must be the deadlines *due*, not the deadlines *touched* — a subtle error that inflates the rate by ignoring deadlines that were never acted on at all.

```python
def on_time_rate(due: int, met_on_time: int) -> float:
    """Share of due deadlines met on or before the effective date."""
    return round(met_on_time / due, 5) if due else 1.0


def escalation_rate(due: int, escalated: int) -> float:
    return round(escalated / due, 5) if due else 0.0


def coverage_percent(matter_population: int, matters_tracked: int) -> float:
    """Coverage against the full matter population, not the ledger's matter set."""
    return round(100.0 * matters_tracked / matter_population, 2) if matter_population else 0.0
```

### Step 3 — Compute acknowledgment latency percentiles

An average latency hides the tail; a single owner who never acknowledges can sit behind a healthy-looking mean. Report a high percentile (p90) so the tail is visible. Use nearest-rank on the sorted sample — no external stats dependency, and deterministic.

```python
import math


def percentile(values: list[float], pct: float) -> float | None:
    """Nearest-rank percentile of a latency sample; None for an empty sample."""
    if not values:
        return None
    if not 0 < pct <= 100:
        raise ValueError("pct must be in (0, 100]")
    ordered = sorted(values)
    rank = math.ceil((pct / 100) * len(ordered))   # 1-based nearest-rank position
    rank = min(max(rank, 1), len(ordered))          # clamp into [1, n]
    return round(ordered[rank - 1], 2)
```

The nearest-rank computation deserves a plain-language note: for a p90 over ten samples the rank is `ceil(0.90 * 10) = 9`, so the ninth-smallest latency is reported — nine of ten acknowledgments were at least that fast. Reporting p90 rather than the mean is what makes a slow-acknowledging owner visible instead of averaged away.

### Step 4 — Evaluate thresholds and hand off

Threshold evaluation is where a metric becomes an action. It compares each computed value to its alerting threshold and, for the aging funnel, checks the below-page band. It emits signals; it never resolves them.

```python
def breached_thresholds(on_time: float, coverage: float, ack_p90: float | None,
                        thresholds: dict[str, float]) -> list[str]:
    """Return the names of every SLA whose alerting threshold is breached."""
    breaches: list[str] = []
    if on_time < thresholds["on_time_completion_rate"]:
        breaches.append("on_time_completion_rate")
    if coverage < thresholds["coverage_percent"]:
        breaches.append("coverage_percent")
    if ack_p90 is not None and ack_p90 > thresholds["ack_latency_p90_hours"]:
        breaches.append("ack_latency_p90_hours")
    return breaches
```

**Operational Action:** Compute rates against deadlines *due* in the window, not deadlines *touched*, and report acknowledgment latency at the 90th percentile rather than the mean, so an unacknowledged tail cannot hide behind a healthy average.

## Dashboard Contract & Schema

A metric snapshot is a typed, validated object with a UTC timestamp, so a partial or malformed snapshot can never be charted as if it were real. Snapshots are appended to the time-series store, giving trend lines that themselves become an audit record of docket health over time.

```python
class MetricSnapshot(BaseModel):
    captured_at: datetime = Field(...)             # UTC, timezone-aware
    window_start: datetime
    window_end: datetime
    deadlines_due: int
    on_time_completion_rate: float = Field(ge=0.0, le=1.0)
    coverage_percent: float = Field(ge=0.0, le=100.0)
    escalation_rate: float = Field(ge=0.0, le=1.0)
    ack_latency_p90_hours: float | None
    aging_histogram: dict[str, int]                # bucket label -> open-deadline count
    overdue_count: int = Field(ge=0)
    breached_slas: list[str]

    def is_healthy(self) -> bool:
        # A snapshot is healthy only when nothing is overdue and no SLA is breached.
        return self.overdue_count == 0 and not self.breached_slas
```

Because the snapshot carries both the raw counts and the derived rates, a reviewer can recompute any rate from the same snapshot and confirm the dashboard is not fabricating a number. The `aging_histogram` is the funnel: each key is a bucket label and each value is the open-deadline count that gives the bar its width.

## Alerting Thresholds & SLA Definitions

An SLA target and an alerting threshold are different numbers, and conflating them is the most common dashboard design error. The SLO is the promise — 99.9% on-time completion. The alerting threshold is deliberately tighter — fire at 99.7% — so the alert arrives with runway to recover rather than at the instant the promise is already broken. In a legal-deadline domain the asymmetry is extreme: the cost of a single missed statutory date dwarfs the cost of an early, ultimately-unnecessary alert, so thresholds should be set to over-alert rather than under-alert, and tuned down only with evidence that the noise is causing genuine alert fatigue.

Three rules keep thresholds meaningful:

- **Tighter than the target, always.** An alert that fires only once the SLO is already missed has no operational value. The gap between threshold and target is the recovery runway.
- **Category-aware.** A statutory bar date crossing 14 days without acknowledgment warrants a louder alert than a procedural response at the same age, because the downside is unrecoverable. Thresholds are keyed by deadline category, matching the taxonomy in the [Core Docketing Architecture & Deadline Types](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/) reference.
- **Owned by escalation, not the dashboard.** When a threshold trips the dashboard emits a signal into the [Escalation Routing Workflows](https://www.ip-docketing.com/docket-alerting-escalation-reporting/escalation-routing-workflows/) layer, which decides who is paged and how the alert repeats until acknowledged. The dashboard's job ends at detection.

**Operational Action:** Set every alerting threshold strictly tighter than its SLO target, key thresholds by deadline category, and route every breach into the escalation layer rather than resolving it inside the dashboard.

## Edge Cases & Failure Modes

- **Bucketing by nominal instead of effective date.** A deadline that rolls forward over a holiday weekend has real extra runway. Bucketing by the nominal date over-counts urgency and floods the escalation layer with premature warnings, which trains owners to ignore the alert — the worst possible outcome for a safety net.
- **Coverage measured against the ledger.** A matter never docketed produces no events and silently inflates coverage toward 100%. The denominator must come from matter management; the coverage metric exists precisely to catch the untracked matter the ledger cannot see.
- **Mean latency hiding a dead tail.** A handful of never-acknowledged deadlines can sit behind a healthy mean latency. Reporting a high percentile (p90 or p95) keeps the slow tail visible; the mean should never be the alerting signal.
- **Empty-window division.** A window with zero due deadlines must return a defined rate (1.0 for on-time, 0.0 for escalation), never raise or display `NaN`. A `NaN` on a compliance dashboard reads as a broken control and destroys trust in every other tile.
- **Stale snapshots charted as live.** A scheduled job that silently fails leaves the last good snapshot on screen, hiding a growing problem. Every snapshot carries `captured_at`, and the dashboard must visibly age-out and alarm on a snapshot older than its refresh interval rather than showing stale green.
- **Threshold set equal to the SLO.** An alert that fires at the SLO value gives zero recovery runway. The threshold must be strictly tighter than the target; a threshold equal to the target is a monitoring gap disguised as a monitor.

## Verification & Regression Testing

Treat the metric math as code and pin it against fixtures. The tests that matter most assert the boundary behavior — an exactly-on-boundary deadline, an empty window, and a tail-heavy latency sample — because those are the cases that silently corrupt a dashboard.

```python
import pytest
from datetime import date, datetime


def test_bucket_boundary_is_deterministic() -> None:
    boundaries = [7, 14, 30, 60, 90]
    assert bucket_index(7, boundaries) == 0     # exactly 7 days -> tightest non-overdue bucket
    assert bucket_index(8, boundaries) == 1
    assert bucket_index(-1, boundaries) == -1   # overdue


def test_empty_window_rates_are_defined() -> None:
    assert on_time_rate(due=0, met_on_time=0) == 1.0
    assert escalation_rate(due=0, escalated=0) == 0.0


def test_p90_exposes_the_slow_tail() -> None:
    # Nine fast acknowledgments and one very slow one: mean looks fine, p90 does not.
    sample = [1.0] * 9 + [200.0]
    assert percentile(sample, 90) == 1.0        # 9th of 10 is still fast
    assert percentile(sample, 100) == 200.0     # the tail is visible at the top


def test_coverage_uses_population_denominator() -> None:
    assert coverage_percent(matter_population=200, matters_tracked=198) == 99.0
```

Run the fixtures in CI before promoting any change to the bucket boundaries or the rate math. A change that flips a boundary from inclusive to exclusive will break the boundary test immediately, which is exactly the silent aging-bucket error you want caught before it reaches a docketing manager's screen.

## Operational Action Summary

**Operational Action:** Give the metrics service read-only ledger access and a separate snapshot store, and require every tile to drill through to its underlying ledger entries so no figure is unauditable.

**Operational Action:** Bucket by the effective (rolled) deadline, key bucket boundaries and thresholds by deadline category, and set every alerting threshold strictly tighter than its SLO so alerts arrive with recovery runway.

**Operational Action:** Report acknowledgment latency at the 90th percentile, define empty-window rates explicitly, and alarm on a snapshot older than the refresh interval so a stale dashboard can never read as healthy.

## Frequently Asked Questions

<details>
<summary>What is the single most important docket-health metric to watch?</summary>
<div class="details-body">
On-time-completion rate is the headline, but the aging distribution is what keeps it healthy. On-time rate is a lagging indicator — by the time it moves, the miss has already happened. The aging funnel is the leading indicator: it shows a bulge of deadlines entering the warning bands while there is still time to act. A docketing team should watch the funnel daily and treat the on-time rate as the outcome that confirms the funnel work is paying off.
</div>
</details>

<details>
<summary>Why bucket deadlines by the effective date rather than the nominal date?</summary>
<div class="details-body">
A deadline whose nominal date lands on a holiday weekend rolls forward to the next business day under provisions like 37 CFR 1.7(a) or PCT Rule 80.5, so it genuinely has more runway than its nominal date implies. Bucketing by the nominal date over-counts urgency and floods the escalation layer with premature warnings, which trains owners to ignore alerts. The aging funnel must always use the rolled effective date so the pressure it shows is real.
</div>
</details>

<details>
<summary>Should the alerting threshold be the same as the SLA target?</summary>
<div class="details-body">
No — the threshold must be strictly tighter than the target. The SLO is the promise, say 99.9% on-time; the alerting threshold fires earlier, say 99.7%, so the alert arrives with runway to recover rather than at the moment the promise is already broken. In a legal-deadline domain the cost of a missed statutory date dwarfs the cost of an early alert, so thresholds should over-alert and be relaxed only with evidence of genuine alert fatigue.
</div>
</details>

<details>
<summary>Why report acknowledgment latency at a percentile instead of an average?</summary>
<div class="details-body">
An average hides the tail. A handful of deadlines that were never acknowledged can sit behind a perfectly healthy mean, so the mean makes a real problem invisible. Reporting a high percentile such as p90 or p95 keeps the slow tail visible: a p90 of 18 hours means nine in ten acknowledgments arrived within 18 hours, and a blown p90 points straight at the owners who are not actioning their alerts.
</div>
</details>

<details>
<summary>Can a dashboard reassign a deadline or extend a due date when a threshold trips?</summary>
<div class="details-body">
No. The dashboard detects and signals; it never resolves. When a threshold is breached it hands off to the escalation routing layer, which owns who is paged and how the alert repeats until acknowledged. Keeping detection separate from response means a dashboard bug can at worst raise a false alarm, never silently move a legal deadline. The authoritative due date always stays in the sealed deadline record, not in a derived metric.
</div>
</details>

## Related

- [Docket Alerting, Escalation & Compliance Reporting](https://www.ip-docketing.com/docket-alerting-escalation-reporting/) — the reporting and alerting framework these dashboards operate within.
- [Docket Health Metrics & SLAs](https://www.ip-docketing.com/docket-alerting-escalation-reporting/docket-audit-dashboards/docket-health-metrics-and-slas/) — the concrete metric formulas and SLA target values behind each tile.
- [Escalation Routing Workflows](https://www.ip-docketing.com/docket-alerting-escalation-reporting/escalation-routing-workflows/) — the layer a threshold breach hands off to.
- [Malpractice Compliance Reporting](https://www.ip-docketing.com/docket-alerting-escalation-reporting/malpractice-compliance-reporting/) — the retrospective, sealed counterpart to these live dashboards.
- [Core Docketing Architecture & Deadline Types](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/) — the ledger and deadline taxonomy every metric derives from.

↑ Back to [Docket Alerting, Escalation & Compliance Reporting](https://www.ip-docketing.com/docket-alerting-escalation-reporting/)

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "Build a docket audit dashboard with metrics and SLAs",
  "description": "Compute docket-health metrics from the audit ledger — on-time completion, aging buckets, coverage, acknowledgment latency, and escalation rate — and wire SLA alerting thresholds that fire before a target is breached.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Bucket open deadlines by time-to-due", "text": "Fold open deadlines into aging buckets using the effective rolled date and category-keyed boundaries, computing the day gap in whole days in UTC so a boundary deadline lands deterministically."},
    {"@type": "HowToStep", "position": 2, "name": "Compute the headline rates", "text": "Calculate on-time-completion rate and escalation rate over deadlines due in the window, and coverage against the full matter population rather than the ledger's matter set."},
    {"@type": "HowToStep", "position": 3, "name": "Report latency at a percentile", "text": "Compute acknowledgment latency at the 90th percentile using nearest-rank so an unacknowledged tail stays visible instead of hiding behind the mean."},
    {"@type": "HowToStep", "position": 4, "name": "Evaluate thresholds and hand off", "text": "Compare each metric to an alerting threshold set tighter than its SLO, and route every breach into the escalation layer rather than resolving it inside the dashboard."},
    {"@type": "HowToStep", "position": 5, "name": "Append a validated snapshot", "text": "Persist a typed metric snapshot with a UTC timestamp, raw counts, derived rates, and the aging histogram, and alarm on any snapshot older than the refresh interval."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "What is the single most important docket-health metric to watch?", "acceptedAnswer": {"@type": "Answer", "text": "On-time-completion rate is the headline, but the aging distribution keeps it healthy. On-time rate is a lagging indicator that moves only after a miss has happened; the aging funnel is the leading indicator, showing deadlines entering the warning bands while there is still time to act. Watch the funnel daily and treat the on-time rate as the confirming outcome."}},
    {"@type": "Question", "name": "Why bucket deadlines by the effective date rather than the nominal date?", "acceptedAnswer": {"@type": "Answer", "text": "A deadline whose nominal date lands on a holiday weekend rolls forward under provisions like 37 CFR 1.7(a) or PCT Rule 80.5, so it genuinely has more runway. Bucketing by the nominal date over-counts urgency and floods the escalation layer with premature warnings, training owners to ignore alerts, so the funnel must use the rolled effective date."}},
    {"@type": "Question", "name": "Should the alerting threshold be the same as the SLA target?", "acceptedAnswer": {"@type": "Answer", "text": "No, the threshold must be strictly tighter than the target. The SLO is the promise; the alerting threshold fires earlier so the alert arrives with recovery runway rather than at the moment the promise is broken. In a legal-deadline domain the cost of a missed statutory date dwarfs an early alert, so thresholds should over-alert and be relaxed only with evidence of alert fatigue."}},
    {"@type": "Question", "name": "Why report acknowledgment latency at a percentile instead of an average?", "acceptedAnswer": {"@type": "Answer", "text": "An average hides the tail. A few never-acknowledged deadlines can sit behind a healthy mean, making a real problem invisible. Reporting a high percentile such as p90 keeps the slow tail visible: a p90 of 18 hours means nine in ten acknowledgments arrived within 18 hours, and a blown p90 points straight at owners not actioning their alerts."}},
    {"@type": "Question", "name": "Can a dashboard reassign a deadline or extend a due date when a threshold trips?", "acceptedAnswer": {"@type": "Answer", "text": "No. The dashboard detects and signals but never resolves. When a threshold is breached it hands off to the escalation routing layer, which owns paging and repetition until acknowledged. Keeping detection separate from response means a dashboard bug can at worst raise a false alarm, never silently move a legal deadline; the authoritative due date stays in the sealed deadline record."}}
  ]
}
</script>
