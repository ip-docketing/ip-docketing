---
title: "Building a Docket Escalation Ladder in Python"
description: "A focused, runnable Python implementation of an SLA-driven docket escalation ladder — typed tiers, persisted timers, acknowledgment gates, forward-only promotion, and a hash-chained append-only audit ledger for every transition."
slug: building-a-docket-escalation-ladder-in-python
type: reference
breadcrumb: "Building a Docket Escalation Ladder in Python"
datePublished: 2026-07-16
dateModified: 2026-07-16
---

# Building a Docket Escalation Ladder in Python

A docket escalation ladder is a small, deterministic state machine: it holds one unacknowledged deadline alert at a tier, starts an SLA timer, and on each evaluation either resolves the alert (a human acknowledged it), waits (the timer is still running), or promotes it to the next tier and restarts the timer. This page implements that machine in idiomatic Python 3.11+, with every transition sealed into a hash-chained audit ledger.

It is the runnable counterpart to the [Escalation Routing Workflows](https://www.ip-docketing.com/docket-alerting-escalation-reporting/escalation-routing-workflows/) design and consumes the unacknowledged reminders produced by the [Deadline Reminder Cadence Engines](https://www.ip-docketing.com/docket-alerting-escalation-reporting/deadline-reminder-cadence-engines/) upstream. The goal is a self-contained core you can drop into a scheduler tick and test without a database or a message bus.

## What the Ladder Must Guarantee

Before any code, four properties fix the design. Promotion is **forward-only** — an alert climbs and never descends, so a deadline cannot ping-pong while its window closes. Only an **attributable acknowledgment** stops the ladder — not a delivery receipt, not elapsed time alone. Timers are **absolute expiry instants**, not in-memory countdowns, so a process restart resumes every in-flight escalation. And every transition is **immutably logged** to an append-only, hash-chained ledger, because the escalation record is the primary evidence in a missed-deadline inquiry. The implementation below encodes each property directly rather than leaving it to convention.

<svg viewBox="0 0 820 540" role="img" aria-labelledby="ladder-title ladder-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="ladder-title">The escalation ladder evaluation loop for a single alert</title>
  <desc id="ladder-desc">Each scheduler tick calls evaluate on an alert. First it checks whether the alert was acknowledged in its window; if so the alert is RESOLVED, an ACKNOWLEDGED entry is written, and the ladder stops. Otherwise it checks whether the SLA expiry has been reached; if not, it waits with a no-op until the next tick. If the expiry is reached, it checks whether the alert is already at the top tier; if not, it escalates by incrementing the tier, restarting the SLA timer, writing an ESCALATED entry, and looping back so the next tick re-evaluates the new tier. If it is already at the top tier, the alert fails closed to a manual backstop, writing a BREACHED_FINAL entry and triggering a client notice. Every emitted transition writes to an append-only, hash-chained ledger.</desc>
  <defs>
    <marker id="ladder-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <!-- spine: evaluate -->
  <rect x="310" y="24" width="200" height="46" rx="10" fill="var(--ink,#1f3a68)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="410" y="45" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">evaluate(alert, now)</text>
  <text x="410" y="61" text-anchor="middle" font-size="9" fill="var(--paper,#fbfaf6)" fill-opacity="0.85">one scheduler tick</text>
  <!-- D1 -->
  <rect x="310" y="104" width="200" height="52" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="410" y="127" text-anchor="middle" font-size="11.5" font-weight="600" fill="currentColor">Acknowledged in</text>
  <text x="410" y="143" text-anchor="middle" font-size="11.5" font-weight="600" fill="currentColor">window?</text>
  <!-- D2 -->
  <rect x="310" y="200" width="200" height="52" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="410" y="223" text-anchor="middle" font-size="11.5" font-weight="600" fill="currentColor">SLA expiry</text>
  <text x="410" y="239" text-anchor="middle" font-size="11.5" font-weight="600" fill="currentColor">reached?</text>
  <!-- D3 -->
  <rect x="310" y="296" width="200" height="52" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="410" y="319" text-anchor="middle" font-size="11.5" font-weight="600" fill="currentColor">Already at</text>
  <text x="410" y="335" text-anchor="middle" font-size="11.5" font-weight="600" fill="currentColor">top tier?</text>
  <!-- escalate -->
  <rect x="310" y="392" width="200" height="56" rx="10" fill="var(--paper,#fbfaf6)" stroke="var(--plum,#6a3a72)" stroke-width="1.8"/>
  <text x="410" y="414" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">ESCALATE</text>
  <text x="410" y="430" text-anchor="middle" font-size="8.8" fill="currentColor" fill-opacity="0.75">tier += 1 · restart timer · emit ESCALATED</text>
  <!-- outcomes -->
  <rect x="600" y="104" width="190" height="52" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="695" y="127" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">RESOLVED</text>
  <text x="695" y="143" text-anchor="middle" font-size="8.8" fill="currentColor" fill-opacity="0.75">emit ACKNOWLEDGED · stop</text>
  <rect x="600" y="200" width="190" height="52" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="695" y="223" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">WAIT</text>
  <text x="695" y="239" text-anchor="middle" font-size="8.8" fill="currentColor" fill-opacity="0.75">no-op until next tick</text>
  <rect x="600" y="296" width="190" height="52" rx="10" fill="var(--ink,#1f3a68)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="695" y="317" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--paper,#fbfaf6)">MANUAL BACKSTOP</text>
  <text x="695" y="334" text-anchor="middle" font-size="8.6" fill="var(--paper,#fbfaf6)" fill-opacity="0.85">emit BREACHED_FINAL · notice</text>
  <!-- spine arrows -->
  <path d="M410 70L410 104" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#ladder-arrow)"/>
  <path d="M410 156L410 200" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#ladder-arrow)"/>
  <text x="418" y="180" font-size="9" font-weight="600" fill="currentColor" fill-opacity="0.8">no</text>
  <path d="M410 252L410 296" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#ladder-arrow)"/>
  <text x="418" y="276" font-size="9" font-weight="600" fill="currentColor" fill-opacity="0.8">yes</text>
  <path d="M410 348L410 392" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#ladder-arrow)"/>
  <text x="418" y="372" font-size="9" font-weight="600" fill="currentColor" fill-opacity="0.8">no</text>
  <!-- branch arrows to outcomes -->
  <path d="M510 130L598 130" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#ladder-arrow)"/>
  <text x="548" y="122" text-anchor="middle" font-size="9" font-weight="600" fill="currentColor" fill-opacity="0.8">yes</text>
  <path d="M510 226L598 226" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#ladder-arrow)"/>
  <text x="548" y="218" text-anchor="middle" font-size="9" font-weight="600" fill="currentColor" fill-opacity="0.8">no</text>
  <path d="M510 322L598 322" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#ladder-arrow)"/>
  <text x="548" y="314" text-anchor="middle" font-size="9" font-weight="600" fill="currentColor" fill-opacity="0.8">yes</text>
  <!-- feedback loop -->
  <path d="M310 420L120 420L120 47L306 47" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#ladder-arrow)"/>
  <text x="128" y="236" font-size="9" fill="currentColor" fill-opacity="0.72">loop: next tick</text>
  <text x="128" y="250" font-size="9" fill="currentColor" fill-opacity="0.72">re-evaluates new tier</text>
  <!-- ledger band -->
  <rect x="40" y="470" width="740" height="50" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.4" stroke-dasharray="5 4"/>
  <circle cx="66" cy="495" r="6" fill="var(--ink,#1f3a68)"/>
  <text x="415" y="490" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">Every ESCALATED / ACKNOWLEDGED / BREACHED_FINAL transition</text>
  <text x="415" y="506" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.72">→ append-only, hash-chained audit ledger (SHA-256)</text>
</svg>

## Modelling Tiers and Alerts

Start with immutable, typed definitions. The ladder is a tuple of frozen tiers so it cannot be mutated at runtime, and each tier carries its role, its SLA as a `timedelta`, and the channels it may use. Modelling the role as a string that is later resolved against an assignment table — rather than a person — keeps the ladder stable across staffing changes.

```python
from __future__ import annotations

import hashlib
from dataclasses import dataclass
from datetime import datetime, timedelta
from enum import Enum
from zoneinfo import ZoneInfo

UTC = ZoneInfo("UTC")


class AlertStatus(str, Enum):
    ACTIVE = "ACTIVE"                 # timer running at the current tier
    ACKNOWLEDGED = "ACKNOWLEDGED"     # terminal: a human accepted ownership
    BREACHED_FINAL = "BREACHED_FINAL"  # terminal: top tier lapsed → manual backstop


@dataclass(frozen=True)
class EscalationTier:
    role: str
    sla: timedelta
    channels: tuple[str, ...]


# Ordered ladder: paralegal → manager → attorney → group lead.
LADDER: tuple[EscalationTier, ...] = (
    EscalationTier("paralegal", timedelta(hours=8), ("email", "in_app")),
    EscalationTier("docketing_manager", timedelta(hours=4), ("email", "in_app", "sms")),
    EscalationTier("responsible_attorney", timedelta(hours=2), ("sms", "phone")),
    EscalationTier("practice_group_lead", timedelta(hours=1), ("sms", "page", "phone")),
)


@dataclass
class EscalatingAlert:
    """One deadline's live escalation state. `sla_expiry` is an absolute instant."""
    deadline_id: str
    tier_index: int
    sla_expiry: datetime
    status: AlertStatus = AlertStatus.ACTIVE

    @property
    def tier(self) -> EscalationTier:
        return LADDER[self.tier_index]

    @classmethod
    def open(cls, deadline_id: str, started: datetime) -> "EscalatingAlert":
        if started.tzinfo is None:
            raise ValueError("started must be timezone-aware")  # reject naive datetimes
        return cls(deadline_id, 0, started.astimezone(UTC) + LADDER[0].sla)
```

## The Append-Only Ledger

The ledger is a hash-chained log. Each entry binds its fields and the previous entry's hash into a SHA-256 digest, so reordering or back-dating any entry breaks the chain — the tamper-evidence a reviewer relies on. In production this backs onto write-once storage; here it is an in-memory list with the same contract, matching the immutable-ledger discipline of the [Core Docketing Architecture & Deadline Types](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/) reference.

```python
@dataclass
class LedgerEntry:
    deadline_id: str
    tier_role: str
    status: str
    actor: str
    occurred_utc: str
    prev_hash: str
    record_hash: str


class AppendOnlyLedger:
    def __init__(self) -> None:
        self._entries: list[LedgerEntry] = []
        self._tip = "0" * 64          # genesis hash

    def append(self, deadline_id: str, tier_role: str, status: str,
               actor: str, now: datetime) -> LedgerEntry:
        occurred = now.astimezone(UTC).isoformat()
        material = "|".join([deadline_id, tier_role, status, actor, occurred, self._tip])
        record_hash = hashlib.sha256(material.encode("utf-8")).hexdigest()
        entry = LedgerEntry(deadline_id, tier_role, status, actor,
                            occurred, self._tip, record_hash)
        self._entries.append(entry)
        self._tip = record_hash        # chain forward
        return entry

    @property
    def entries(self) -> list[LedgerEntry]:
        return list(self._entries)
```

## The Evaluation Loop

`evaluate` is the whole state machine and maps one-to-one onto the flowchart above. It is pure with respect to time — it takes `now` as an argument rather than reading the clock — which is what makes it testable. A running timer is a no-op; a breach either promotes and restarts the timer or, at the top rung, fails closed.

```python
def evaluate(alert: EscalatingAlert, now: datetime,
             ledger: AppendOnlyLedger) -> AlertStatus:
    """Advance one alert by a single tick. Forward-only; never descends."""
    if alert.status is not AlertStatus.ACTIVE:
        return alert.status                       # terminal — nothing to do
    if now < alert.sla_expiry:
        return alert.status                       # WAIT: timer still running

    # SLA breached without acknowledgment.
    if alert.tier_index + 1 < len(LADDER):
        breached_role = alert.tier.role
        alert.tier_index += 1                     # promote forward
        alert.sla_expiry = now + alert.tier.sla   # restart timer for the new tier
        ledger.append(alert.deadline_id, breached_role,
                      AlertStatus.ACTIVE.value + "->ESCALATED", "system", now)
        return alert.status                       # stays ACTIVE at the new tier

    # Top tier lapsed: fail closed into the manual backstop.
    alert.status = AlertStatus.BREACHED_FINAL
    ledger.append(alert.deadline_id, alert.tier.role,
                  AlertStatus.BREACHED_FINAL.value, "system", now)
    return alert.status


def acknowledge(alert: EscalatingAlert, who: str, now: datetime,
                ledger: AppendOnlyLedger) -> AlertStatus:
    """A human accepts ownership. Only an ACTIVE alert can be acknowledged."""
    if alert.status is not AlertStatus.ACTIVE:
        return alert.status
    alert.status = AlertStatus.ACKNOWLEDGED
    ledger.append(alert.deadline_id, alert.tier.role,
                  AlertStatus.ACKNOWLEDGED.value, who, now)
    return alert.status
```

Notice that `acknowledge` records *who* accepted and at which tier's role, while an escalation is authored by `"system"`. That distinction is what lets a reviewer see the difference between a human taking ownership and the machine promoting an alert nobody answered.

## Running the Ladder

A short driver shows the intended flow: a paralegal never acknowledges, the alert escalates to the docketing manager after the 8-hour SLA, and the manager acknowledges within their window.

```python
ledger = AppendOnlyLedger()
start = datetime(2026, 7, 16, 9, 0, tzinfo=UTC)
alert = EscalatingAlert.open("US-OA-4488", start)

# 9 hours later: the paralegal's 8h SLA lapsed → escalate to the manager.
evaluate(alert, start + timedelta(hours=9), ledger)
assert alert.tier.role == "docketing_manager"
assert alert.status is AlertStatus.ACTIVE

# The manager acknowledges an hour after that, inside their 4h window.
acknowledge(alert, "j.okafor", start + timedelta(hours=10), ledger)
assert alert.status is AlertStatus.ACKNOWLEDGED

for e in ledger.entries:
    print(e.tier_role, e.status, e.actor, e.occurred_utc)
```

The demo uses plain wall-clock hours for clarity. In production the SLA windows are measured in *business hours* against the shared office calendar, so an alert firing late on a Friday does not breach over a weekend — the same calendar the cadence engine and rule engine use, which keeps escalation timing defensible.

**Operational Action:** Take `now` as an argument everywhere and store `sla_expiry` as an absolute UTC instant. A durable scheduler then re-evaluates persisted alerts on restart, so a redeploy never silently forgets an in-flight escalation.

## Testing

Because the machine is time-driven and forward-only, tests assert three things: a breach promotes, an acknowledgment stops the ladder, and the ledger stays chained.

```python
import pytest
from datetime import datetime, timedelta


def test_breach_promotes_and_restarts_timer() -> None:
    led = AppendOnlyLedger()
    start = datetime(2026, 7, 16, 9, 0, tzinfo=UTC)
    a = EscalatingAlert.open("D-9", start)
    evaluate(a, start + timedelta(hours=9), led)     # 8h SLA lapsed
    assert a.tier_index == 1                         # promoted forward
    assert a.sla_expiry == start + timedelta(hours=9) + timedelta(hours=4)


def test_acknowledgment_is_terminal() -> None:
    led = AppendOnlyLedger()
    start = datetime(2026, 7, 16, 9, 0, tzinfo=UTC)
    a = EscalatingAlert.open("D-9", start)
    acknowledge(a, "m.ruiz", start + timedelta(hours=1), led)
    # A later tick must not resurrect or escalate a resolved alert.
    evaluate(a, start + timedelta(hours=99), led)
    assert a.status is AlertStatus.ACKNOWLEDGED
    assert a.tier_index == 0


def test_ledger_chain_is_linked() -> None:
    led = AppendOnlyLedger()
    start = datetime(2026, 7, 16, 9, 0, tzinfo=UTC)
    a = EscalatingAlert.open("D-9", start)
    evaluate(a, start + timedelta(hours=9), led)     # ESCALATED entry
    acknowledge(a, "m.ruiz", start + timedelta(hours=10), led)
    entries = led.entries
    assert len(entries) == 2
    assert entries[1].prev_hash == entries[0].record_hash


def test_naive_start_is_rejected() -> None:
    with pytest.raises(ValueError):
        EscalatingAlert.open("D-9", datetime(2026, 7, 16, 9, 0))  # no tzinfo
```

## Frequently Asked Questions

<details>
<summary>Why does the evaluate function take the current time as an argument?</summary>
<div class="details-body">
Because a function that reads the clock internally cannot be tested deterministically — you would have to sleep in real time to exercise an 8-hour SLA. Passing <code>now</code> in makes <code>evaluate</code> pure with respect to time, so a test can advance the clock instantly and assert the exact transition. It also lets a durable scheduler replay persisted alerts against a controlled instant on restart, which is what makes in-flight escalations survive a redeploy.
</div>
</details>

<details>
<summary>What stops a resolved alert from escalating again on a later tick?</summary>
<div class="details-body">
Both <code>evaluate</code> and <code>acknowledge</code> early-return unless the alert is ACTIVE. Once an alert reaches a terminal status — ACKNOWLEDGED or BREACHED_FINAL — every subsequent tick is a no-op, so a resolved deadline can never be resurrected or promoted, even if the scheduler keeps ticking for days. The test that runs <code>evaluate</code> 99 hours after acknowledgment asserts exactly this.
</div>
</details>

<details>
<summary>Why record escalations as "system" but acknowledgments with a person's name?</summary>
<div class="details-body">
The actor field is what lets a reviewer distinguish a human taking ownership from the machine promoting an alert nobody answered. An escalation is authored by the system because no person acted; an acknowledgment names the individual who accepted the deadline at that tier. That attribution is the core evidentiary value of the ledger — it shows not just that the process ran, but precisely who was accountable at each rung and when.
</div>
</details>

## Related

- [Escalation Routing Workflows](https://www.ip-docketing.com/docket-alerting-escalation-reporting/escalation-routing-workflows/) — the design this code implements, including the responsibility ladder and SLA model.
- [Deadline Reminder Cadence Engines](https://www.ip-docketing.com/docket-alerting-escalation-reporting/deadline-reminder-cadence-engines/) — the reminders whose unacknowledged tiers open an escalation.
- [Building a Fallback Routing System for Patent Dockets](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/building-a-fallback-routing-system-for-patent-dockets/) — the fail-closed backstop pattern the top rung reuses.
- [Core Docketing Architecture & Deadline Types](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/) — the append-only, hash-chained ledger contract.

↑ Back to [Escalation Routing Workflows](https://www.ip-docketing.com/docket-alerting-escalation-reporting/escalation-routing-workflows/)

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "Build a docket escalation ladder in Python",
  "description": "Implement an SLA-driven escalation ladder as a deterministic, forward-only state machine with typed tiers, absolute timers, acknowledgment gates, and a hash-chained append-only audit ledger.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Model immutable typed tiers and alert state", "text": "Define a frozen ladder of roles with SLA timedeltas and channels, and an alert dataclass holding an absolute UTC sla_expiry and a status enum that rejects naive datetimes."},
    {"@type": "HowToStep", "position": 2, "name": "Build a hash-chained append-only ledger", "text": "Write each transition as a SHA-256 record binding its fields to the previous entry's hash so reordering or back-dating breaks the chain."},
    {"@type": "HowToStep", "position": 3, "name": "Implement a time-pure evaluation loop", "text": "Take now as an argument; wait while the timer runs, promote forward and restart the timer on breach, and fail closed at the top tier into a manual backstop."},
    {"@type": "HowToStep", "position": 4, "name": "Gate on attributable acknowledgment and test", "text": "Let only an ACTIVE alert be acknowledged by a named person, and test that a breach promotes, an acknowledgment is terminal, and the ledger stays chained."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "Why does the evaluate function take the current time as an argument?", "acceptedAnswer": {"@type": "Answer", "text": "A function that reads the clock internally cannot be tested deterministically without sleeping in real time. Passing now in makes evaluate pure with respect to time, so a test can advance the clock instantly and assert the exact transition, and a durable scheduler can replay persisted alerts against a controlled instant on restart so in-flight escalations survive a redeploy."}},
    {"@type": "Question", "name": "What stops a resolved alert from escalating again on a later tick?", "acceptedAnswer": {"@type": "Answer", "text": "Both evaluate and acknowledge early-return unless the alert is ACTIVE. Once an alert reaches a terminal status of ACKNOWLEDGED or BREACHED_FINAL, every subsequent tick is a no-op, so a resolved deadline can never be resurrected or promoted even if the scheduler keeps ticking."}},
    {"@type": "Question", "name": "Why record escalations as system but acknowledgments with a person's name?", "acceptedAnswer": {"@type": "Answer", "text": "The actor field distinguishes a human taking ownership from the machine promoting an alert nobody answered. An escalation is authored by system because no person acted; an acknowledgment names the individual who accepted the deadline at that tier, which is the core evidentiary value of the ledger."}}
  ]
}
</script>
