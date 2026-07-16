---
title: "Copendency Requirements for Continuation Applications"
description: "The 35 U.S.C. § 120 copendency rule for continuation applications — a child must be filed before the parent grants, is abandoned, or proceedings terminate — plus benefit-claim timing under 37 CFR § 1.78 and a Python family validator."
slug: copendency-requirements-for-continuation-applications
type: reference
breadcrumb: "Copendency Requirements for Continuation Applications"
datePublished: 2026-07-16
dateModified: 2026-07-16
---

# Copendency Requirements for Continuation Applications

Copendency is the requirement, imposed by 35 U.S.C. § 120, that a continuation application be filed before the prior application it claims benefit from is patented, abandoned, or has proceedings terminated. It is the load-bearing condition of the entire continuing-application system: without an unbroken chain of copending applications, a continuation is not entitled to its parent's filing date, and every claim collapses to the continuation's own, far later date — exposing them to years of intervening prior art.

This procedure sits under [Continuation & CIP Deadline Tracking](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/continuation-cip-deadline-tracking/) and supplies the copendency check that the [Priority Claim Chain Validation](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/priority-claim-chain-validation/) engine relies on when it traverses a multi-generation family. Where terminal-disclaimer tracking watches the child's own prosecution, copendency watches the *parent's* terminal events — the moments that close the window forever.

## The Rule, Precisely Stated

The statute at [35 U.S.C. § 120](https://www.uspto.gov/web/offices/pac/mpep/mpep-9015-appx-l.html) conditions benefit on the later application being "filed before the patenting or abandonment of or termination of proceedings on the first application." Three distinct terminal events can close the copendency window, and a docketing system must recognize all three:

- **Patenting.** The parent issues as a patent. A patent grants at the beginning of its issue date, so a continuation filed *on* the issue date is copending, but one filed the following day is not. The issue date is the hard boundary.
- **Abandonment.** The parent goes abandoned — most commonly by failure to respond to an Office action, which takes effect the day after the last extendable response date under 37 CFR § 1.135, or by failure to pay the issue fee. Abandonment is dangerous precisely because it arrives silently; no affirmative notice defines the moment for the docket unless the system computes it.
- **Termination of proceedings.** Proceedings end — for example, after an appeal decision with no further action available. This is the least common but must still be modeled as a window-closing event.

There is no grace period on copendency and no petition to revive a lost benefit claim once the window has closed. This is what makes it a *statutory* deadline in the taxonomy defined by the [Core Docketing Architecture & Deadline Types](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/) reference — categorically unrecoverable, unlike the petition-curable benefit-claim statement discussed below. The examination guidance is collected in [MPEP § 211.01(b)](https://www.uspto.gov/web/offices/pac/mpep/s211.html).

<svg viewBox="0 0 900 440" role="img" aria-labelledby="cop-title cop-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="cop-title">Copendency across a three-generation continuation chain</title>
  <desc id="cop-desc">Three pendency bars are stacked as a timeline flowing left to right. The grandparent application was filed in 2018 and granted in 2021; its pendency is the first bar. The parent was filed in 2020, which falls inside the grandparent's pendency, so that link is copending. The continuation child was filed in 2021, which falls inside the parent's pendency, so that link is also copending. Two dashed vertical connectors show each child's filing date rising to the bar of the application whose date it inherits, each marked copending. A separate broken-link example card on the right shows a would-be child filed in 2023, after the parent was abandoned in 2022, which loses section 120 benefit with no petition to cure it. A footer states the rule: a continuation must be filed on or before the day the parent grants, is abandoned, or proceedings terminate.</desc>
  <defs>
    <marker id="cop-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <!-- grandparent pendency bar -->
  <rect x="90" y="64" width="300" height="42" rx="8" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <circle cx="112" cy="85" r="12" fill="var(--ink,#1f3a68)"/>
  <text x="112" y="90" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">1</text>
  <text x="258" y="82" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">GRANDPARENT</text>
  <text x="258" y="97" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">filed 2018 &#8594; granted 2021</text>
  <!-- broken-link example card (top right, unconnected) -->
  <rect x="610" y="64" width="250" height="92" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.6"/>
  <circle cx="634" cy="88" r="12" fill="var(--plum,#6a3a72)"/>
  <text x="634" y="93" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">&#215;</text>
  <text x="742" y="86" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">BROKEN LINK</text>
  <text x="735" y="104" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">child filed 2023, after the</text>
  <text x="735" y="118" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">parent was abandoned 2022</text>
  <text x="735" y="136" text-anchor="middle" font-size="9" font-weight="600" fill="currentColor">&#8594; &#167;120 benefit lost, unrecoverable</text>
  <!-- parent pendency bar -->
  <rect x="250" y="168" width="320" height="42" rx="8" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <circle cx="272" cy="189" r="12" fill="var(--teal,#2e6f7a)"/>
  <text x="272" y="194" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">2</text>
  <text x="418" y="186" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">PARENT</text>
  <text x="418" y="201" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">filed 2020 &#8594; abandoned 2022</text>
  <!-- child pendency bar -->
  <rect x="430" y="272" width="320" height="42" rx="8" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <circle cx="452" cy="293" r="12" fill="var(--plum,#6a3a72)"/>
  <text x="452" y="298" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">3</text>
  <text x="598" y="290" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">CONTINUATION</text>
  <text x="598" y="305" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">filed 2021 (inside parent pendency)</text>
  <!-- copendency connectors -->
  <path d="M250 168L250 108" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#cop-arrow)"/>
  <text x="196" y="140" text-anchor="middle" font-size="9" font-weight="600" fill="currentColor" fill-opacity="0.8">copending &#10003;</text>
  <path d="M430 272L430 212" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#cop-arrow)"/>
  <text x="376" y="244" text-anchor="middle" font-size="9" font-weight="600" fill="currentColor" fill-opacity="0.8">copending &#10003;</text>
  <!-- footer rule -->
  <rect x="90" y="350" width="770" height="60" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="5 4"/>
  <text x="475" y="374" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">35 U.S.C. &#167; 120: each child must be filed BEFORE its parent grants, is abandoned, or proceedings terminate</text>
  <text x="475" y="394" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.8">every link in the chain must be independently copending &#8212; one break collapses the effective date for all applications below it</text>
</svg>

**Operational Action:** Treat every parent terminal event — issue date, computed abandonment date, termination of proceedings — as a copendency alarm on any child that is or might be filed against it. Escalate a copendency miss as statutory/unrecoverable, never as a curable formality.

## Copendency vs. the Benefit-Claim Statement

Copendency is often confused with the benefit-claim timing rule, but they are separate gates with opposite recoverability. Copendency governs *when the child must be filed*; the benefit-claim statement governs *when the child must formally reference the parent*. Under [37 CFR § 1.78](https://www.ecfr.gov/current/title-37/section-1.78), a non-provisional claiming benefit under § 120 must include a specific reference to the prior application in an application data sheet, and § 1.78(d)(3) sets the deadline at the later of four months from the child's actual filing date or sixteen months from the parent's filing date.

The critical difference for the docket is recoverability. A late benefit-claim statement can be accepted on a petition under § 1.78(c) with a fee and an unintentional-delay statement — it is procedural. A copendency failure cannot be cured at all — it is statutory. A system that files a continuation one day after the parent's grant has lost the benefit permanently, and no timely § 1.78 statement can resurrect it. The two must therefore be modeled as distinct deadlines with distinct escalation categories, exactly as the [Continuation & CIP Deadline Tracking](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/continuation-cip-deadline-tracking/) model prescribes.

## Validating Copendency Across a Family

Because § 120 benefit is transitive, copendency must hold at *every* link, not just between the child and its immediate parent. A great-grandchild reaches the original filing date only if the grandparent–parent link and the parent–child link are both copending. A single break anywhere in the chain truncates the effective filing date for everything below the break. The validator below walks a family from a leaf application up to the root, checks each link, and reports the first broken link rather than silently returning a truncated date.

```python
from __future__ import annotations

from dataclasses import dataclass
from datetime import date


@dataclass(frozen=True)
class FamilyLink:
    """One benefit link: `child` claims the filing date of `parent`."""
    child_number: str
    child_filing_date: date
    parent_number: str
    parent_filing_date: date
    # The parent's earliest terminal event (issue, abandonment, or termination).
    # None means the parent is still pending, so copendency is intact.
    parent_terminated_on: date | None


@dataclass(frozen=True)
class CopendencyResult:
    is_valid: bool
    broken_link: FamilyLink | None       # first link that fails, if any
    effective_filing_date: date          # earliest date the leaf can actually claim


def validate_family_copendency(chain: list[FamilyLink]) -> CopendencyResult:
    """Validate 35 U.S.C. 120 copendency along a chain ordered leaf -> root.

    Each link is copending only if the child was filed on or before the parent's
    terminal event (a patent grants at the START of its issue date, so filing ON
    that date is still copending -> the test is `<=`). The first broken link
    truncates the effective filing date to that link's child date, because no
    benefit propagates across a break.
    """
    if not chain:
        raise ValueError("chain must contain at least one FamilyLink")

    # Absent a break, the leaf inherits the root parent's filing date.
    effective = chain[-1].parent_filing_date

    for link in chain:
        terminal = link.parent_terminated_on
        copending = terminal is None or link.child_filing_date <= terminal
        if not copending:
            # Benefit stops here: the leaf keeps only this child's own date.
            return CopendencyResult(
                is_valid=False,
                broken_link=link,
                effective_filing_date=link.child_filing_date,
            )

    return CopendencyResult(
        is_valid=True,
        broken_link=None,
        effective_filing_date=effective,
    )
```

Two design choices carry the compliance weight. The comparison is `<=`, not `<`, because a patent grants at the start of its issue date, so a child filed on the issue date is copending — an off-by-one that would otherwise reject valid continuations. And a broken link returns the *child's* filing date of the failed link, not the root's, because benefit cannot jump a break: everything below the break is stranded on the first surviving date. The result object names the offending link so a paralegal sees exactly where the chain failed, mirroring the break-reporting contract of the [Priority Claim Chain Validation](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/priority-claim-chain-validation/) engine.

**Operational Action:** Re-run family copendency validation on every event that changes a link — a recorded abandonment, an issue-fee payment, a filing-date correction — and store the returned effective filing date and any named broken link on the leaf application, rather than assuming the chain is still intact from a prior run.

## Frequently Asked Questions

<details>
<summary>Is a continuation filed on the same day the parent is granted still copending?</summary>
<div class="details-body">
Yes. A patent grants at the beginning of its issue date, and 35 U.S.C. § 120 requires the continuation to be filed before the patenting of the parent, which the USPTO treats as on or before the issue date. So a continuation filed on the grant date is copending, but one filed the next day is not. This is why the copendency comparison in code must be "on or before" the terminal event, not strictly before it — using a strict inequality would wrongly reject valid same-day continuations.
</div>
</details>

<details>
<summary>What is the difference between losing copendency and missing the benefit-claim deadline?</summary>
<div class="details-body">
They are separate gates with opposite recoverability. Copendency under § 120 governs when the continuation must be filed and is unrecoverable — if the parent has already granted or gone abandoned, the benefit is gone with no petition to cure it. The benefit-claim statement under 37 CFR § 1.78 governs when the child must formally reference the parent and is recoverable by an unintentional-delay petition with a fee. A docketing system must model them as distinct deadlines in different escalation categories.
</div>
</details>

<details>
<summary>Does copendency have to hold at every generation of a family?</summary>
<div class="details-body">
Yes. Section 120 benefit is transitive, so a grandchild reaches the original filing date only if every intermediate link is independently copending. A single broken link — for example an intermediate application that went abandoned before the next child was filed — truncates the effective filing date for everything below the break. That is why a family validator must walk the whole chain and report the first broken link rather than checking only the immediate parent.
</div>
</details>

<details>
<summary>How does a docketing system detect the parent's abandonment date for copendency?</summary>
<div class="details-body">
Abandonment usually arrives silently, so the system must compute it rather than wait for a notice. The most common trigger is failure to respond to an Office action, which takes effect the day after the last extendable response date under 37 CFR § 1.135, or failure to pay the issue fee. The docket should derive that date from the parent's own deadlines and treat it as the copendency window-closing event for any child filed against the parent, escalating it as an unrecoverable deadline.
</div>
</details>

## Related

- [Continuation & CIP Deadline Tracking](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/continuation-cip-deadline-tracking/) — the family-tracking model this copendency check feeds.
- [Priority Claim Chain Validation](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/priority-claim-chain-validation/) — full traversal and break detection across the priority chain.
- [Core Docketing Architecture & Deadline Types](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/) — the taxonomy that classes copendency as a statutory, unrecoverable deadline.

↑ Back to [Continuation & CIP Deadline Tracking](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/continuation-cip-deadline-tracking/)

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "Validate copendency for continuation applications",
  "description": "Check the 35 U.S.C. 120 copendency requirement across a continuation family and distinguish it from the 37 CFR 1.78 benefit-claim deadline.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Identify the parent's terminal events", "text": "Track the parent's issue date, computed abandonment date, and termination of proceedings, because 35 U.S.C. 120 requires the child to be filed before any of these close the copendency window."},
    {"@type": "HowToStep", "position": 2, "name": "Test each link on or before the terminal event", "text": "A patent grants at the start of its issue date, so a child filed on that date is copending; test the child filing date as on or before the parent's terminal event, not strictly before."},
    {"@type": "HowToStep", "position": 3, "name": "Walk the whole chain", "text": "Because benefit is transitive, validate copendency at every generation from leaf to root and report the first broken link, truncating the effective filing date to that link's child date."},
    {"@type": "HowToStep", "position": 4, "name": "Separate copendency from the benefit-claim deadline", "text": "Model the unrecoverable copendency gate distinctly from the petition-recoverable 37 CFR 1.78 benefit-claim statement, whose deadline is the later of four months from the child or sixteen months from the parent."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "Is a continuation filed on the same day the parent is granted still copending?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. A patent grants at the beginning of its issue date, and 35 U.S.C. 120 requires the continuation to be filed before the patenting of the parent, which the USPTO treats as on or before the issue date. A continuation filed on the grant date is copending but one filed the next day is not, which is why the copendency test in code must be on or before the terminal event rather than strictly before."}},
    {"@type": "Question", "name": "What is the difference between losing copendency and missing the benefit-claim deadline?", "acceptedAnswer": {"@type": "Answer", "text": "They are separate gates with opposite recoverability. Copendency under section 120 governs when the continuation must be filed and is unrecoverable once the parent grants or is abandoned. The benefit-claim statement under 37 CFR 1.78 governs when the child must formally reference the parent and is recoverable by an unintentional-delay petition with a fee, so the two must be modeled as distinct deadlines."}},
    {"@type": "Question", "name": "Does copendency have to hold at every generation of a family?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Section 120 benefit is transitive, so a grandchild reaches the original filing date only if every intermediate link is independently copending. A single broken link truncates the effective filing date for everything below it, which is why a family validator must walk the whole chain and report the first broken link rather than checking only the immediate parent."}},
    {"@type": "Question", "name": "How does a docketing system detect the parent's abandonment date for copendency?", "acceptedAnswer": {"@type": "Answer", "text": "Abandonment usually arrives silently, so the system computes it. The common trigger is failure to respond to an Office action, effective the day after the last extendable response date under 37 CFR 1.135, or failure to pay the issue fee. The docket derives that date from the parent's own deadlines and treats it as the copendency window-closing event for any child filed against the parent."}}
  ]
}
</script>
