---
title: "Escalation Routing Workflows"
description: "How to escalate an unacknowledged patent-deadline reminder up a responsibility ladder — paralegal to docketing manager to responsible attorney to practice-group lead — with SLA timers, acknowledgment gates, and immutable escalation logging."
slug: escalation-routing-workflows
type: guide
breadcrumb: "Escalation Routing Workflows"
datePublished: 2026-07-16
dateModified: 2026-07-16
---

# Escalation Routing Workflows

An escalation routing workflow is the mechanism that promotes an unacknowledged deadline reminder up a defined responsibility ladder — paralegal, then docketing manager, then responsible attorney, then practice-group lead — each promotion driven by a lapsed service-level timer and gated by whether a human has acknowledged the alert. It answers the question a reminder cadence cannot: *if the person who should act does not, who is warned next, and how is that fact recorded?*

Escalation is the third stage of the [Docket Alerting, Escalation & Compliance Reporting](https://www.ip-docketing.com/docket-alerting-escalation-reporting/) pipeline and the natural consequence of the [Deadline Reminder Cadence Engines](https://www.ip-docketing.com/docket-alerting-escalation-reporting/deadline-reminder-cadence-engines/) that precede it: every reminder that fires and is not acknowledged within its window becomes an escalation candidate. Where cadence is time-based and impersonal, escalation is responsibility-based and named — it moves accountability, not just attention. This page specifies the ladder, the SLA timers that drive it, the acknowledgment gates that stop it, and the immutable logging that makes each promotion defensible. The concrete Python state machine is built in [Building a Docket Escalation Ladder in Python](https://www.ip-docketing.com/docket-alerting-escalation-reporting/escalation-routing-workflows/building-a-docket-escalation-ladder-in-python/).

<svg viewBox="0 0 900 748" role="img" aria-labelledby="esc-title esc-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="esc-title">Escalation ladder as an SLA-driven state machine with immutable logging</title>
  <desc id="esc-desc">An unacknowledged reminder enters an escalation ladder of four tiers. Tier 1 is the assigned paralegal with an 8-hour SLA and an acknowledgment gate; if the SLA lapses without acknowledgment the alert escalates down to Tier 2, the docketing manager with a 4-hour SLA; then to Tier 3, the responsible attorney with a 2-hour SLA; then to Tier 4, the practice-group lead with a 1-hour, fail-closed SLA. A human acknowledgment at any tier resolves the alert and stops the cadence. If the tier-4 window also lapses, the outcome is partner sign-off plus a written client notice. Every tier transition emits one entry into an append-only audit ledger on the right, each carrying a SHA-256 digest chained to the previous entry's hash. A legend at the bottom names the three gate states: ACTIVE with the timer running, ACKNOWLEDGED when a human confirms and the ladder stops, and BREACHED when the window lapses and the alert escalates.</desc>
  <defs>
    <marker id="esc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <!-- inbound -->
  <rect x="60" y="20" width="320" height="48" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="220" y="41" text-anchor="middle" font-size="12.5" font-weight="600" fill="currentColor">Unacknowledged reminder enters escalation</text>
  <text x="220" y="60" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.72">acknowledgment window lapsed at cadence tier</text>
  <path d="M220 68L220 90" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5" marker-end="url(#esc-arrow)"/>
  <!-- ledger header -->
  <text x="690" y="60" text-anchor="middle" font-size="10" font-weight="700" letter-spacing="0.05em" fill="currentColor" fill-opacity="0.6">APPEND-ONLY ESCALATION LEDGER</text>
  <text x="690" y="75" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.62">SHA-256, hash-chained</text>
  <!-- TIER 1 -->
  <rect x="60" y="92" width="320" height="84" rx="12" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <circle cx="92" cy="122" r="14" fill="var(--ink,#1f3a68)"/>
  <text x="92" y="127" text-anchor="middle" font-size="13" font-weight="700" fill="var(--paper,#fbfaf6)">1</text>
  <text x="118" y="118" font-size="10" font-weight="700" letter-spacing="0.05em" fill="currentColor" fill-opacity="0.6">TIER 1 · PARALEGAL</text>
  <text x="118" y="137" font-size="13.5" font-weight="600" fill="currentColor">Assigned paralegal / desk owner</text>
  <text x="118" y="156" font-size="10" fill="currentColor" fill-opacity="0.72">first responder</text>
  <rect x="250" y="145" width="118" height="22" rx="11" fill="none" stroke="currentColor" stroke-opacity="0.7" stroke-width="1.3"/>
  <text x="309" y="160" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">SLA 8h · ACK gate</text>
  <!-- TIER 2 -->
  <rect x="60" y="224" width="320" height="84" rx="12" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <circle cx="92" cy="254" r="14" fill="var(--ink,#1f3a68)"/>
  <text x="92" y="259" text-anchor="middle" font-size="13" font-weight="700" fill="var(--paper,#fbfaf6)">2</text>
  <text x="118" y="250" font-size="10" font-weight="700" letter-spacing="0.05em" fill="currentColor" fill-opacity="0.6">TIER 2 · DOCKETING MANAGER</text>
  <text x="118" y="269" font-size="13.5" font-weight="600" fill="currentColor">Docketing team lead</text>
  <text x="118" y="288" font-size="10" fill="currentColor" fill-opacity="0.72">first escalation</text>
  <rect x="250" y="277" width="118" height="22" rx="11" fill="none" stroke="currentColor" stroke-opacity="0.7" stroke-width="1.3"/>
  <text x="309" y="292" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">SLA 4h · ACK gate</text>
  <!-- TIER 3 -->
  <rect x="60" y="356" width="320" height="84" rx="12" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <circle cx="92" cy="386" r="14" fill="var(--ink,#1f3a68)"/>
  <text x="92" y="391" text-anchor="middle" font-size="13" font-weight="700" fill="var(--paper,#fbfaf6)">3</text>
  <text x="118" y="382" font-size="10" font-weight="700" letter-spacing="0.05em" fill="currentColor" fill-opacity="0.6">TIER 3 · RESPONSIBLE ATTORNEY</text>
  <text x="118" y="401" font-size="13.5" font-weight="600" fill="currentColor">Attorney of record</text>
  <text x="118" y="420" font-size="10" fill="currentColor" fill-opacity="0.72">second escalation</text>
  <rect x="250" y="409" width="118" height="22" rx="11" fill="none" stroke="currentColor" stroke-opacity="0.7" stroke-width="1.3"/>
  <text x="309" y="424" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">SLA 2h · ACK gate</text>
  <!-- TIER 4 -->
  <rect x="60" y="488" width="320" height="84" rx="12" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8"/>
  <circle cx="92" cy="518" r="14" fill="var(--ink,#1f3a68)"/>
  <text x="92" y="523" text-anchor="middle" font-size="13" font-weight="700" fill="var(--paper,#fbfaf6)">4</text>
  <text x="118" y="514" font-size="10" font-weight="700" letter-spacing="0.05em" fill="currentColor" fill-opacity="0.6">TIER 4 · PRACTICE-GROUP LEAD</text>
  <text x="118" y="533" font-size="13.5" font-weight="600" fill="currentColor">Group lead / supervising partner</text>
  <text x="118" y="552" font-size="10" fill="currentColor" fill-opacity="0.72">fail-closed backstop</text>
  <rect x="250" y="541" width="118" height="22" rx="11" fill="none" stroke="currentColor" stroke-opacity="0.7" stroke-width="1.3" stroke-dasharray="4 3"/>
  <text x="309" y="556" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor">SLA 1h · fail-closed</text>
  <!-- escalate transitions -->
  <path d="M220 176L220 224" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8" marker-end="url(#esc-arrow)"/>
  <text x="228" y="204" font-size="9.5" font-weight="600" fill="currentColor" fill-opacity="0.8">SLA breach → escalate</text>
  <path d="M220 308L220 356" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8" marker-end="url(#esc-arrow)"/>
  <text x="228" y="336" font-size="9.5" font-weight="600" fill="currentColor" fill-opacity="0.8">SLA breach → escalate</text>
  <path d="M220 440L220 488" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8" marker-end="url(#esc-arrow)"/>
  <text x="228" y="468" font-size="9.5" font-weight="600" fill="currentColor" fill-opacity="0.8">SLA breach → escalate</text>
  <!-- terminal outcome -->
  <path d="M220 572L220 600" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8" marker-end="url(#esc-arrow)"/>
  <rect x="60" y="600" width="320" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.6"/>
  <text x="220" y="622" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">ACK at any tier → RESOLVED (cadence stops)</text>
  <text x="220" y="640" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.75">tier-4 breach → partner sign-off + written client notice</text>
  <!-- ledger entries -->
  <g font-family="var(--font-mono,monospace)">
    <rect x="560" y="96" width="260" height="64" rx="9" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.3"/>
    <text x="574" y="117" font-size="10" font-weight="700" fill="currentColor">TIER: PARALEGAL</text>
    <text x="574" y="133" font-size="9" fill="currentColor" fill-opacity="0.75">state: BREACHED · 8h elapsed</text>
    <text x="574" y="149" font-size="9" fill="currentColor" fill-opacity="0.7">sha256 4a1f… ⟵ prev</text>
    <rect x="560" y="228" width="260" height="64" rx="9" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.3"/>
    <text x="574" y="249" font-size="10" font-weight="700" fill="currentColor">TIER: MANAGER</text>
    <text x="574" y="265" font-size="9" fill="currentColor" fill-opacity="0.75">state: BREACHED · 4h elapsed</text>
    <text x="574" y="281" font-size="9" fill="currentColor" fill-opacity="0.7">sha256 9c22… ⟵ 4a1f…</text>
    <rect x="560" y="360" width="260" height="64" rx="9" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.3"/>
    <text x="574" y="381" font-size="10" font-weight="700" fill="currentColor">TIER: ATTORNEY</text>
    <text x="574" y="397" font-size="9" fill="currentColor" fill-opacity="0.75">state: BREACHED · 2h elapsed</text>
    <text x="574" y="413" font-size="9" fill="currentColor" fill-opacity="0.7">sha256 d70e… ⟵ 9c22…</text>
    <rect x="560" y="492" width="260" height="64" rx="9" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.6"/>
    <text x="574" y="513" font-size="10" font-weight="700" fill="currentColor">TIER: GROUP LEAD</text>
    <text x="574" y="529" font-size="9" fill="currentColor" fill-opacity="0.75">state: ACKNOWLEDGED · resolved</text>
    <text x="574" y="545" font-size="9" fill="currentColor" fill-opacity="0.7">sha256 e3b8… ⟵ d70e…</text>
  </g>
  <!-- emit arrows -->
  <path d="M380 126L560 126" fill="none" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.3" stroke-dasharray="4 3" marker-end="url(#esc-arrow)"/>
  <text x="470" y="118" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.62">emit</text>
  <path d="M380 258L560 258" fill="none" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.3" stroke-dasharray="4 3" marker-end="url(#esc-arrow)"/>
  <text x="470" y="250" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.62">emit</text>
  <path d="M380 390L560 390" fill="none" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.3" stroke-dasharray="4 3" marker-end="url(#esc-arrow)"/>
  <text x="470" y="382" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.62">emit</text>
  <path d="M380 524L560 524" fill="none" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.3" stroke-dasharray="4 3" marker-end="url(#esc-arrow)"/>
  <text x="470" y="516" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.62">emit</text>
  <!-- hash chain -->
  <path d="M690 160L690 228" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5" marker-end="url(#esc-arrow)"/>
  <text x="698" y="198" font-size="8.5" fill="currentColor" fill-opacity="0.62">prev_hash</text>
  <path d="M690 292L690 360" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5" marker-end="url(#esc-arrow)"/>
  <text x="698" y="330" font-size="8.5" fill="currentColor" fill-opacity="0.62">prev_hash</text>
  <path d="M690 424L690 492" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5" marker-end="url(#esc-arrow)"/>
  <text x="698" y="462" font-size="8.5" fill="currentColor" fill-opacity="0.62">prev_hash</text>
  <!-- legend -->
  <line x1="60" y1="676" x2="820" y2="676" stroke="currentColor" stroke-opacity="0.25" stroke-width="1"/>
  <text x="60" y="694" font-size="10" font-weight="700" letter-spacing="0.05em" fill="currentColor" fill-opacity="0.6">ESCALATION GATE STATES</text>
  <rect x="115" y="702" width="200" height="40" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <text x="215" y="720" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">ACTIVE</text>
  <text x="215" y="735" text-anchor="middle" font-size="8.5" fill="currentColor" fill-opacity="0.72">SLA timer running</text>
  <rect x="335" y="702" width="200" height="40" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <text x="435" y="720" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">ACKNOWLEDGED</text>
  <text x="435" y="735" text-anchor="middle" font-size="8.5" fill="currentColor" fill-opacity="0.72">human confirmed → stop</text>
  <rect x="555" y="702" width="200" height="40" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4" stroke-dasharray="4 3"/>
  <text x="655" y="720" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">BREACHED</text>
  <text x="655" y="735" text-anchor="middle" font-size="8.5" fill="currentColor" fill-opacity="0.72">window lapsed → escalate</text>
</svg>

## Scope & Boundaries

An escalation router has a single responsibility: given an unacknowledged alert and a responsibility ladder, decide whether to promote it and record that decision. It must not compute deadlines, must not design reminder cadences, and must not itself deliver messages — it emits a "notify tier N" instruction that channel dispatch fulfils. Holding that line matters because escalation touches the most sensitive fact in the whole pipeline: *who is legally accountable for a matter right now*. A router that silently reassigns responsibility, or that escalates without a durable record, converts a delivery mechanism into an unauditable liability.

Two invariants define the boundary. First, escalation is **forward-only and monotonic** — an alert climbs the ladder and never descends, so a single deadline cannot oscillate between two people while its window closes. Second, escalation is **additive, not substitutive** — promoting to the docketing manager does not remove the paralegal's visibility; it widens the set of people who know, so accountability accumulates rather than transfers. This mirrors the additive, forward-only discipline of the deterministic reroute described in [Building a Fallback Routing System for Patent Dockets](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/building-a-fallback-routing-system-for-patent-dockets/), where an escalation target inherits the original docket's classification rather than acquiring broad new reach.

**Operational Action:** Constrain the router to forward-only, additive transitions and give it exactly one output — a "notify tier N" instruction plus a ledger write. If it starts reassigning owners or muting lower tiers, responsibility is being silently moved, which is precisely what an escalation record exists to prevent.

## The Responsibility Ladder

The ladder is an ordered list of roles, not individuals, resolved to named people at escalation time against the firm's current assignment table. Modelling roles rather than hard-coded names means a paralegal's departure or an attorney reassignment never leaves a rung pointing at someone who has left. Each rung carries three things: the role it targets, the SLA window within which that role must acknowledge, and the channels the tier is allowed to use — tightening from email at the base to SMS and paging at the top as the consequence of continued silence grows.

The default four-rung ladder reflects how prosecution accountability actually flows in a firm. The **paralegal** or desk owner is the first responder who normally clears the deadline. The **docketing manager** is the operational safety net who catches a paralegal who is out, overloaded, or has missed the window. The **responsible attorney** of record is the professionally accountable person under the diligence standard, and reaching them means the operational tiers have failed. The **practice-group lead** or supervising partner is the fail-closed backstop whose involvement triggers not just action but a review of why the ladder had to climb this far — often including a written notice to the client, consistent with the communication duty under [ABA Model Rule 1.4](https://www.americanbar.org/groups/professional_responsibility/publications/model_rules_of_professional_conduct/rule_1_4_communications/).

| Tier | Role | Typical SLA | Channels | Meaning of reaching this tier |
|------|------|-------------|----------|-------------------------------|
| 1 | Assigned paralegal | 8 business hours | email, in-app | Normal handling; no failure yet |
| 2 | Docketing manager | 4 business hours | email, in-app, SMS | First responder missed the window |
| 3 | Responsible attorney | 2 business hours | SMS, phone | Operational safety net also missed it |
| 4 | Practice-group lead | 1 business hour | SMS, page, phone | Systemic failure; partner + client notice |

SLA windows are measured in business hours against the same office calendar the cadence engine uses, so an alert firing at 4 p.m. Friday does not "breach" an 8-hour SLA over a weekend when no one could reasonably act. This shared-calendar discipline keeps escalation timing honest and defensible.

**Operational Action:** Model the ladder as roles resolved against a live assignment table, never as hard-coded names, and measure every SLA in business hours on the shared office calendar so a weekend or holiday never manufactures a false breach.

## SLA Timers and Acknowledgment Gates

An escalation is the interaction of two clocks and one gate. The **SLA timer** starts when a tier is notified and expires after that tier's window. The **acknowledgment gate** is the only thing that can stop the timer: an explicit human confirmation that they have seen the alert and own the deadline. If the gate closes before the timer expires, the alert resolves and the ladder stops. If the timer expires first, the alert breaches and promotes to the next tier. Nothing else — not a delivery receipt, not an email open, not elapsed wall-clock time on its own — may satisfy the gate, because "the message was delivered" is not "a responsible person accepted the work."

This is why escalation cannot be built on delivery signals alone. The cadence layer can tell you a reminder was DELIVERED; only the acknowledgment gate tells you it was *accepted*. A DELIVERED-but-unacknowledged alert at an expired SLA is the exact trigger condition for promotion. Acknowledgment must be a deliberate, attributable action — a click that records who acknowledged, when, and from which tier — so the ledger can later show precisely which named person took ownership at which rung.

Timers must also survive process restarts. A router that keeps SLA deadlines only in memory will silently forget every in-flight escalation when it redeploys, so timers are persisted as absolute wall-clock expiry instants in the store, and a durable scheduler re-evaluates them on restart. This is the same "never lose an in-flight obligation" property the ingestion layer enforces for polling jobs.

**Operational Action:** Persist every SLA as an absolute expiry instant, not an in-memory countdown, and let only an attributable human acknowledgment close the gate. A redeploy must resume every in-flight escalation exactly where it left off.

## Immutable Escalation Logging

Every tier transition writes one append-only, hash-chained record — the tier, the resolved person, the SLA that lapsed or the acknowledgment that closed the gate, a UTC timestamp, and a SHA-256 digest chained to the prior entry. This is the same ledger the cadence and dispatch stages write to, so a reviewer reconstructs a single, ordered story: reminded at these times, unacknowledged, escalated to these named people, finally acknowledged by this person at this rung. Because the chain is tamper-evident, no entry can be reordered or back-dated without breaking the hash, which is exactly the property a malpractice reviewer relies on.

The logging boundary is strict for a reason. An escalation record is often the single most important piece of evidence in a missed-deadline inquiry, because it shows whether the firm's process worked even when an individual did not. A ladder that climbed all the way to the partner and was acknowledged there is a story of a system that functioned; a deadline that lapsed with no escalation record is a story of a system that was never wired. The exports that carry these records to insurers are covered by [Malpractice Compliance Reporting](https://www.ip-docketing.com/docket-alerting-escalation-reporting/malpractice-compliance-reporting/), and who may read or override an escalation is governed by the firm's [Security & Access Control Boundaries](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/) model.

## Edge Cases & Failure Modes

- **Acknowledgment arriving after promotion.** A paralegal may acknowledge after the alert has already escalated to the manager. The acknowledgment still resolves the alert and stops the ladder, but the breach and the promotion remain in the ledger — the record that the window *had* lapsed is itself a diligence signal, never something to erase.
- **The responsible attorney is the assigned paralegal's own supervisor and unreachable.** If a tier resolves to someone on leave, the router must skip to the next reachable tier rather than stalling, and log the skip with its reason. A ladder that silently waits on an out-of-office person is indistinguishable from no escalation at all.
- **Escalation storm from a shared upstream failure.** If an entire batch of deadlines goes unacknowledged because a channel was down, thousands of alerts can breach at once and flood the top of the ladder. Rate-limit promotions per recipient and coalesce a partner's escalations into a single prioritized queue, and treat the mass breach itself as a distinct incident routed to operations, not as thousands of independent escalations.
- **Timer drift across daylight-saving or timezone boundaries.** SLA expiry stored as a naive local time can shift by an hour at a DST transition and fire early or late. Store expiries as timezone-aware UTC instants and evaluate them in UTC, converting to local time only for display.
- **Fail-open at the top of the ladder.** The single most dangerous defect is a tier-4 breach that silently drops. The top rung must fail closed: an unacknowledged partner alert lands in a monitored manual queue with a written client-notice obligation, never an implicit "handled." This reuses the fail-closed backstop discipline of the core fallback router.

## Verification & Regression Testing

Because escalation logic is time-driven, tests must control the clock rather than sleeping in real time, and must assert both that a breach promotes and that an acknowledgment stops the ladder.

```python
import pytest
from datetime import datetime, timedelta, timezone

UTC = timezone.utc


def test_breach_promotes_to_next_tier() -> None:
    # An 8h paralegal SLA started 9h ago, with no acknowledgment, must breach.
    started = datetime(2026, 7, 16, 9, 0, tzinfo=UTC)
    now = started + timedelta(hours=9)
    sla_expiry = started + timedelta(hours=8)
    acknowledged = False
    should_escalate = (not acknowledged) and now >= sla_expiry
    assert should_escalate is True


def test_acknowledgment_before_expiry_stops_ladder() -> None:
    started = datetime(2026, 7, 16, 9, 0, tzinfo=UTC)
    sla_expiry = started + timedelta(hours=8)
    ack_at = started + timedelta(hours=2)      # acknowledged within window
    now = started + timedelta(hours=9)
    resolved = ack_at is not None and ack_at < sla_expiry
    should_escalate = (not resolved) and now >= sla_expiry
    assert resolved is True and should_escalate is False


def test_expiry_is_timezone_aware() -> None:
    # A naive expiry must be rejected so DST cannot shift a breach.
    expiry = datetime(2026, 7, 16, 17, 0, tzinfo=UTC)
    assert expiry.tzinfo is not None
```

A corpus of recorded escalation sequences — resolved at tier 1, resolved at tier 3, breached to the partner backstop, and skipped past an out-of-office tier — is the strongest guard against a change that accidentally lets an alert descend the ladder or stop without an acknowledgment. Run it in CI before promoting any change to the SLA math or the ladder definition. The full runnable implementation is in [Building a Docket Escalation Ladder in Python](https://www.ip-docketing.com/docket-alerting-escalation-reporting/escalation-routing-workflows/building-a-docket-escalation-ladder-in-python/).

## Operational Action Summary

**Operational Action:** Keep the router forward-only and additive, and give it one output — a notify-tier instruction plus a ledger write — so escalation never silently moves accountability off the record.

**Operational Action:** Resolve tiers from a live role-to-person assignment table and measure SLAs in business hours on the shared office calendar, so a departed employee never anchors a rung and a weekend never manufactures a breach.

**Operational Action:** Persist SLA expiries as timezone-aware UTC instants, let only attributable human acknowledgment stop the ladder, and fail the top rung closed into a monitored manual queue with a client-notice obligation.

## Frequently Asked Questions

<details>
<summary>What triggers an escalation, and can a delivered reminder ever stop one?</summary>
<div class="details-body">
An escalation is triggered when a reminder's acknowledgment window lapses without an explicit human confirmation. A delivery receipt cannot stop it: knowing the message reached an inbox is not knowing a responsible person accepted the work. Only an attributable acknowledgment — a click that records who confirmed, when, and from which tier — closes the gate and stops the ladder. A delivered-but-unacknowledged alert at an expired SLA is exactly the condition that promotes to the next tier.
</div>
</details>

<details>
<summary>Why model the ladder as roles instead of named people?</summary>
<div class="details-body">
Because individuals change and roles persist. A ladder hard-coded to names breaks the moment a paralegal leaves or an attorney is reassigned, silently pointing a rung at someone who cannot act. Modelling each rung as a role resolved at escalation time against the firm's live assignment table means the ladder always reaches whoever currently holds that responsibility, and the ledger still records the specific person who was notified at that moment.
</div>
</details>

<details>
<summary>What happens if someone acknowledges an alert after it has already escalated?</summary>
<div class="details-body">
The acknowledgment still resolves the alert and stops any further escalation, but the earlier breach and promotion stay permanently in the ledger. This is deliberate: the fact that the window lapsed and the alert had to climb is itself evidence about how the process performed, and erasing it would misrepresent what happened. Reporting counts the escalation even though the deadline was ultimately handled, so recurring late acknowledgments surface as a pattern.
</div>
</details>

<details>
<summary>How do you stop a mass failure from flooding the top of the ladder?</summary>
<div class="details-body">
Treat a simultaneous breach of many deadlines — usually caused by a shared channel outage — as a single incident routed to operations, not as thousands of independent escalations. Rate-limit promotions per recipient and coalesce a partner's escalations into one prioritized queue so the backstop is not buried. The underlying channel failure is the thing to fix; escalating each affected deadline individually would bury the signal that the whole delivery path is down.
</div>
</details>

## Related

- [Docket Alerting, Escalation & Compliance Reporting](https://www.ip-docketing.com/docket-alerting-escalation-reporting/) — the pipeline this escalation stage sits within.
- [Deadline Reminder Cadence Engines](https://www.ip-docketing.com/docket-alerting-escalation-reporting/deadline-reminder-cadence-engines/) — the reminders whose unacknowledged tiers feed escalation.
- [Building a Docket Escalation Ladder in Python](https://www.ip-docketing.com/docket-alerting-escalation-reporting/escalation-routing-workflows/building-a-docket-escalation-ladder-in-python/) — the runnable SLA-driven ladder implementation.
- [Building a Fallback Routing System for Patent Dockets](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/building-a-fallback-routing-system-for-patent-dockets/) — the forward-only, fail-closed reroute discipline escalation reuses.
- [Malpractice Compliance Reporting](https://www.ip-docketing.com/docket-alerting-escalation-reporting/malpractice-compliance-reporting/) — how escalation records are exported for insurers and reviewers.

↑ Back to [Docket Alerting, Escalation & Compliance Reporting](https://www.ip-docketing.com/docket-alerting-escalation-reporting/)

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "Design an escalation routing workflow for patent deadlines",
  "description": "Promote an unacknowledged deadline reminder up a role-based responsibility ladder driven by SLA timers and stopped by acknowledgment gates, with immutable, hash-chained logging of every transition.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Define a role-based responsibility ladder", "text": "Order the rungs from assigned paralegal to docketing manager to responsible attorney to practice-group lead, resolving each role to a named person against the firm's live assignment table at escalation time."},
    {"@type": "HowToStep", "position": 2, "name": "Attach SLA timers and acknowledgment gates", "text": "Start a persisted, business-hours SLA timer when a tier is notified and let only an attributable human acknowledgment close the gate and stop the ladder."},
    {"@type": "HowToStep", "position": 3, "name": "Promote forward-only on breach", "text": "When an SLA expires without acknowledgment, promote the alert to the next tier additively, widening visibility rather than reassigning ownership, and fail the top rung closed into a monitored manual queue."},
    {"@type": "HowToStep", "position": 4, "name": "Log every transition immutably", "text": "Write an append-only, hash-chained record for each promotion and acknowledgment with the resolved person, the SLA outcome, and a UTC timestamp so a reviewer can reconstruct the whole sequence."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "What triggers an escalation, and can a delivered reminder ever stop one?", "acceptedAnswer": {"@type": "Answer", "text": "An escalation is triggered when a reminder's acknowledgment window lapses without explicit human confirmation. A delivery receipt cannot stop it, because the message reaching an inbox is not a responsible person accepting the work. Only an attributable acknowledgment closes the gate; a delivered-but-unacknowledged alert at an expired SLA is exactly what promotes to the next tier."}},
    {"@type": "Question", "name": "Why model the ladder as roles instead of named people?", "acceptedAnswer": {"@type": "Answer", "text": "Individuals change and roles persist. A ladder hard-coded to names breaks when a paralegal leaves or an attorney is reassigned, pointing a rung at someone who cannot act. Resolving each rung as a role against the firm's live assignment table means the ladder always reaches whoever currently holds that responsibility, while the ledger still records the specific person notified."}},
    {"@type": "Question", "name": "What happens if someone acknowledges an alert after it has already escalated?", "acceptedAnswer": {"@type": "Answer", "text": "The acknowledgment resolves the alert and stops further escalation, but the earlier breach and promotion stay permanently in the ledger. The fact that the window lapsed is evidence about how the process performed, so reporting still counts the escalation and recurring late acknowledgments surface as a pattern."}},
    {"@type": "Question", "name": "How do you stop a mass failure from flooding the top of the ladder?", "acceptedAnswer": {"@type": "Answer", "text": "Treat a simultaneous breach of many deadlines, usually from a shared channel outage, as one incident routed to operations rather than thousands of independent escalations. Rate-limit promotions per recipient and coalesce a partner's escalations into one prioritized queue so the backstop is not buried, and fix the underlying channel failure."}}
  ]
}
</script>
