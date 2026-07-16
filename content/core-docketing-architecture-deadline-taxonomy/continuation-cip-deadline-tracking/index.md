---
title: "Continuation & CIP Deadline Tracking"
description: "Tracking copendency, benefit-claim windows, priority-chain integrity, and terminal-disclaimer exposure for continuation, divisional, and continuation-in-part applications under 35 U.S.C. § 120 and 37 CFR §§ 1.78 and 1.321."
slug: continuation-cip-deadline-tracking
type: guide
breadcrumb: "Continuation & CIP Deadline Tracking"
datePublished: 2026-07-16
dateModified: 2026-07-16
---

# Continuation & CIP Deadline Tracking

A continuing application inherits a filing date it did not earn, and a docketing system's job is to prove — for every claim, on demand — that the inheritance is still valid. Continuations, divisionals, and continuation-in-part (CIP) applications each reach back to a prior application's filing date under 35 U.S.C. § 120, but that benefit is conditional on copendency, on a timely benefit-claim statement, and on an unbroken priority chain. Miss any one condition and the child silently loses years of effective filing date, exposing every claim to intervening prior art.

This page specifies how to track the deadlines and dependencies that keep a continuing family defensible: the copendency gate under § 120, the four-month/sixteen-month benefit-claim window under 37 CFR § 1.78, the integrity of the chain that everything downstream reads, and the obviousness-type double patenting exposure that a terminal disclaimer under 37 CFR § 1.321 resolves. It sits beneath the [Core Docketing Architecture & Deadline Types](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/) reference, feeds the [Priority Claim Chain Validation](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/priority-claim-chain-validation/) engine that verifies the links, and hands term inputs to [Patent Term Adjustment Calculation](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/patent-term-adjustment-calculation/). Two focused procedures — [Tracking Terminal Disclaimer Deadlines](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/continuation-cip-deadline-tracking/tracking-terminal-disclaimer-deadlines/) and [Copendency Requirements for Continuation Applications](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/continuation-cip-deadline-tracking/copendency-requirements-for-continuation-applications/) — treat two of these gates in depth.

<svg viewBox="0 0 960 500" role="img" aria-labelledby="fam-title fam-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="fam-title">Continuation family tree with the copendency gate and benefit-claim window</title>
  <desc id="fam-desc">A prior non-provisional application is the section 120 benefit anchor. Two conditions govern any child that claims its filing date. On the left, the copendency gate under 35 U.S.C. section 120 requires the child to be filed before the parent grants, is abandoned, or proceedings terminate. On the right, the benefit-claim window under 37 CFR section 1.78 requires the specific reference to be filed by the later of four months from the child's filing or sixteen months from the parent's filing. Three child types branch from the parent through a distribution bus: a continuation shares the same disclosure with new or broader claims and takes the parent's effective filing date; a divisional carries claims restricted out of the parent and also takes the parent's date; a continuation-in-part adds new matter and therefore has a split effective date, where claims supported by the parent keep the parent's date but claims relying on the newly added matter take the CIP's own later filing date. A footer notes that obviousness-type double patenting is resolved by a terminal disclaimer under 37 CFR section 1.321, and that the 20-year term under 35 U.S.C. section 154 runs from the earliest non-provisional parent, so a CIP does not restart the term clock.</desc>
  <defs>
    <marker id="fam-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <!-- parent anchor -->
  <rect x="380" y="28" width="200" height="68" rx="12" fill="var(--ink,#1f3a68)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="480" y="52" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--paper,#fbfaf6)">Prior Application (Parent)</text>
  <text x="480" y="70" text-anchor="middle" font-size="9.5" fill="var(--paper,#fbfaf6)" fill-opacity="0.85">non-provisional &#8226; filed 12 Mar 2021</text>
  <text x="480" y="86" text-anchor="middle" font-size="9.5" fill="var(--paper,#fbfaf6)" fill-opacity="0.85">&#167;120 benefit anchor</text>
  <!-- copendency callout -->
  <rect x="30" y="30" width="300" height="64" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="180" y="50" text-anchor="middle" font-size="10.5" font-weight="700" letter-spacing="0.04em" fill="currentColor">COPENDENCY GATE &#8226; 35 U.S.C. &#167; 120</text>
  <text x="180" y="68" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.78">child must be filed BEFORE the parent</text>
  <text x="180" y="84" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.78">grants, is abandoned, or proceedings end</text>
  <path d="M330 62L376 62" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#fam-arrow)"/>
  <!-- benefit-claim window callout -->
  <rect x="630" y="30" width="300" height="64" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="780" y="50" text-anchor="middle" font-size="10.5" font-weight="700" letter-spacing="0.04em" fill="currentColor">BENEFIT-CLAIM WINDOW &#8226; 37 CFR &#167; 1.78</text>
  <text x="780" y="68" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.78">specific reference due by the later of</text>
  <text x="780" y="84" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.78">4 mo from child filing OR 16 mo from parent</text>
  <path d="M630 62L584 62" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#fam-arrow)"/>
  <!-- distribution bus -->
  <path d="M480 96L480 140" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.6"/>
  <path d="M260 140L700 140" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <path d="M260 140L260 178" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#fam-arrow)"/>
  <path d="M480 140L480 178" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#fam-arrow)"/>
  <path d="M700 140L700 178" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#fam-arrow)"/>
  <text x="480" y="132" text-anchor="middle" font-size="9" font-weight="600" fill="currentColor" fill-opacity="0.75">&#167;120 benefit claim</text>
  <!-- continuation -->
  <rect x="160" y="180" width="200" height="90" rx="11" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <circle cx="184" cy="204" r="12" fill="var(--ink,#1f3a68)"/>
  <text x="184" y="209" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">1</text>
  <text x="260" y="234" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">CONTINUATION</text>
  <text x="260" y="251" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">same disclosure,</text>
  <text x="260" y="264" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">broader or other claims</text>
  <!-- divisional -->
  <rect x="380" y="180" width="200" height="90" rx="11" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <circle cx="404" cy="204" r="12" fill="var(--teal,#2e6f7a)"/>
  <text x="404" y="209" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">2</text>
  <text x="480" y="234" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">DIVISIONAL</text>
  <text x="480" y="251" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">claims restricted out</text>
  <text x="480" y="264" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">of the parent</text>
  <!-- CIP -->
  <rect x="600" y="180" width="200" height="90" rx="11" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <circle cx="624" cy="204" r="12" fill="var(--plum,#6a3a72)"/>
  <text x="624" y="209" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">3</text>
  <text x="700" y="234" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">CONTINUATION-IN-PART</text>
  <text x="700" y="251" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">adds new matter to</text>
  <text x="700" y="264" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">the disclosure</text>
  <!-- child to effective-date chip arrows -->
  <path d="M260 270L260 298" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#fam-arrow)"/>
  <path d="M480 270L480 298" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#fam-arrow)"/>
  <path d="M700 270L700 298" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#fam-arrow)"/>
  <!-- effective-date chips -->
  <rect x="160" y="300" width="200" height="72" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="260" y="324" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">Effective date = parent</text>
  <text x="260" y="342" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">every claim fully supported</text>
  <text x="260" y="357" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">by the parent disclosure</text>
  <rect x="380" y="300" width="200" height="72" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="480" y="324" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">Effective date = parent</text>
  <text x="480" y="342" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">same disclosure, split</text>
  <text x="480" y="357" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">out by restriction</text>
  <rect x="600" y="300" width="200" height="72" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.7"/>
  <text x="700" y="324" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">Split effective date</text>
  <text x="700" y="342" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">old matter = parent date</text>
  <text x="700" y="357" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">new matter = CIP filing</text>
  <!-- footer band -->
  <rect x="30" y="404" width="900" height="72" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="5 4"/>
  <text x="480" y="430" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">Obviousness-type double patenting &#8594; terminal disclaimer under 37 CFR &#167; 1.321 aligns expiry with the reference patent</text>
  <text x="480" y="453" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.8">20-year term (35 U.S.C. &#167; 154) runs from the earliest non-provisional parent &#8212; a CIP adds matter but does not restart the term clock</text>
  <text x="480" y="469" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.62">continuation and divisional inherit one date; a CIP carries two</text>
</svg>

## What Resets and What Carries Forward

The three continuing-application types share one mechanism — a benefit claim to a prior application under 35 U.S.C. § 120 — but differ in what they add to the disclosure, and that difference drives every deadline the docket must track. A docketing model that stores only "child of parent" without recording the *type* cannot compute the right effective filing date, cannot flag the correct double-patenting exposure, and cannot decide which claims are vulnerable to intervening art.

- **Continuation** — the same disclosure as the parent, pursuing different or broader claims. No new matter is added, so every claim is entitled to the parent's filing date, and the priority chain is a straight inheritance.
- **Divisional** — carved out of the parent in response to a restriction requirement under 35 U.S.C. § 121, pursuing an invention the examiner forced out. Same disclosure, same effective date, with the added benefit that § 121 provides a safe harbor against double-patenting rejections based on the parent when the divisional is filed as a direct consequence of the restriction.
- **Continuation-in-part (CIP)** — repeats the parent's disclosure *and* adds new subject matter. This is the case that breaks the simple inheritance model: claims fully supported by the parent's disclosure keep the parent's date, but any claim relying on the newly added matter is entitled only to the CIP's own, later filing date. A CIP therefore carries a *split* effective filing date that must be resolved per claim, not per application.

The 35 U.S.C. § 120 statutory text, its restriction-safe-harbor sibling § 121, and the examination guidance in [MPEP § 211](https://www.uspto.gov/web/offices/pac/mpep/s211.html) are the authoritative sources for these distinctions. The consolidated statute is published by the USPTO at [35 U.S.C. § 120](https://www.uspto.gov/web/offices/pac/mpep/mpep-9015-appx-l.html).

**Operational Action:** Store the continuing-application relationship as a typed edge — `CONTINUATION`, `DIVISIONAL`, or `CIP` — never a generic "parent" pointer. The type is what selects the effective-date rule, the double-patenting rule, and the safe-harbor logic; inferring it later from the filing paper is a reconstruction the ledger should never have to do.

## Copendency: The Gate Under 35 U.S.C. § 120

Copendency is the single non-negotiable precondition for a § 120 benefit claim. The statute requires that the later application be "filed before the patenting or abandonment of or termination of proceedings on the first application." Framed as a docketing rule: **a continuing application must be filed on or before the day the parent grants, is expressly or implicitly abandoned, or has proceedings terminated.** There is no grace period. If the parent issues as a patent on a Tuesday, a continuation filed that same Tuesday is copending (a patent grants at the beginning of its issue date), but one filed Wednesday is not — and the child is reduced to its own filing date for all purposes.

This makes the parent's *terminal events* the deadlines the system must watch, not the child's. The two that matter most in practice are the issue date, published on the [USPTO Issue Notification](https://www.uspto.gov/patents/search) and payable via the issue-fee transaction, and abandonment, which arrives silently — an unanswered Office action goes abandoned the day after the last extendable response date under 37 CFR § 1.135. A docketing engine must therefore treat the parent's issue-fee payment as a copendency alarm: once the issue fee is paid, the window to file a continuation is closing on the projected issue date, typically about three weeks later.

The mechanics of validating copendency across a multi-generation family — grandparent to parent to child, each link independently copending — are detailed in [Copendency Requirements for Continuation Applications](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/continuation-cip-deadline-tracking/copendency-requirements-for-continuation-applications/). The priority-chain traversal that confirms every link is unbroken is owned by the [Priority Claim Chain Validation](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/priority-claim-chain-validation/) engine.

**Operational Action:** When the parent's issue fee is paid, open a hard copendency deadline dated to the projected issue date and escalate it as a statutory (unrecoverable) category. Filing a continuation the day after grant is not a curable defect — the benefit claim is simply void.

## The Benefit-Claim Window Under 37 CFR § 1.78

Copendency establishes that a benefit claim is *available*; 37 CFR § 1.78 governs when it must be *perfected*. For a non-provisional application claiming the benefit of a prior non-provisional under § 120, [37 CFR § 1.78(d)](https://www.ecfr.gov/current/title-37/section-1.78) requires a specific reference to the prior application in an application data sheet, and § 1.78(d)(3) fixes the deadline: the reference must be submitted within the later of **four months from the actual filing date of the later application** or **sixteen months from the filing date of the prior application**. The same later-of-four-or-sixteen structure governs provisional benefit claims under § 1.78(a)(4); a docketing system should compute both from the same primitive.

Missing this window does not always kill the benefit claim outright — it converts a matter-of-right statement into a petition. A delayed benefit claim can be accepted only on a petition under § 1.78(c) or (e) with a fee and a statement that the delay was unintentional. That petition is itself a deadline-bearing event and a cost, so the four-month/sixteen-month date is a genuine docketing deadline, not a formality.

The window's two anchors move independently, and which one controls flips depending on how long after the parent the child is filed:

| Scenario | Child filed | 4 mo from child | 16 mo from parent | Controlling deadline |
|----------|-------------|-----------------|-------------------|----------------------|
| Early continuation | 2 mo after parent | parent + 6 mo | parent + 16 mo | 16 mo from parent (later) |
| Late continuation | 15 mo after parent | parent + 19 mo | parent + 16 mo | 4 mo from child (later) |
| Continuation at grant | 30 mo after parent | child + 4 mo | already elapsed | 4 mo from child (later) |

Because the controlling anchor changes, the deadline can only be computed correctly with calendar-accurate month arithmetic — `relativedelta`, never a fixed day count — and both candidate dates must be evaluated and the later one taken. The engine that performs this belongs to the [Automated Deadline Calculation & Rule Engines](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/) framework, but the input — parent filing date, child filing date, benefit type — originates here.

**Operational Action:** Compute both § 1.78 anchors on the day a continuing application is filed, persist the later date as the benefit-claim deadline, and alarm it as procedural (petition-recoverable). Never assume the four-month anchor controls; for continuations filed within a year of the parent, the sixteen-month anchor is later and is the true deadline.

## Priority-Chain Integrity and Effective Filing Dates

A continuing family is only as strong as its weakest link. Because § 120 benefit is transitive — a great-grandchild reaches the original filing date only if every intermediate application validly claimed benefit to the one before it — a single defective link collapses the effective filing date for everything downstream of it. A common failure is an intermediate application that never perfected its own § 1.78 benefit claim, or one that was abandoned before the next child was filed, breaking copendency mid-chain. The child two generations later then inherits not the original 2019 filing date it relies on, but the date of the first valid link above the break.

For a CIP, the analysis is per claim rather than per application, and this is where most portfolios get it wrong. The effective filing date under 35 U.S.C. § 100(i) and § 102 is determined claim by claim: a claim whose full scope finds written-description and enablement support under 35 U.S.C. § 112(a) in the parent keeps the parent's date; a claim that reads on matter added only in the CIP gets the CIP's actual filing date. The docket cannot store one effective date for a CIP — it must record that the application carries *two* candidate dates and that resolution requires a support analysis of each claim.

The traversal, cycle detection, and break-point reporting that formalize this are the subject of [Priority Claim Chain Validation](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/priority-claim-chain-validation/). What this page fixes is the data the validator consumes: a typed, dated, per-link family graph.

**Operational Action:** Model the family as a directed graph of typed benefit edges and re-run chain validation on every event that touches a link — an abandonment, a new benefit claim, a filing-date correction. Treat any CIP node as carrying an unresolved split date until a per-claim support analysis is recorded against it.

## Obviousness-Type Double Patenting and Terminal Disclaimers

Continuing applications routinely produce claims that are not patentably distinct from claims already granted in the parent or a sibling. That triggers a non-statutory, obviousness-type double patenting (ODP) rejection, and the standard cure is a terminal disclaimer under [37 CFR § 1.321](https://www.ecfr.gov/current/title-37/section-1.321). The disclaimer does two things a docketing system must model: it disclaims the terminal portion of the later patent's term so it expires no later than the referenced patent, and it includes a binding condition that the two patents remain **commonly owned** for the disclaimer — and the patent's enforceability against the disclaimed term — to hold.

For the docket, an ODP-triggering Office action is a procedural event that opens the ordinary response window (the shortened statutory period under 37 CFR § 1.134, extendable under § 1.136(a)), plus a distinct sub-task: prepare and file the terminal disclaimer with the correct reference patent or application and the § 1.321 fee. The examination framework for ODP is set out in [MPEP § 804](https://www.uspto.gov/web/offices/pac/mpep/s804.html). Because the terminal disclaimer permanently ties the child's expiry to the reference patent, filing one against the wrong reference — or against a reference that itself later has its term adjusted — is a term-defining error, not a clerical one.

The full mechanics of flagging the triggering action, tracking the response and disclaimer-filing windows, and recording the common-ownership condition are covered in [Tracking Terminal Disclaimer Deadlines](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/continuation-cip-deadline-tracking/tracking-terminal-disclaimer-deadlines/). Note the § 121 safe harbor: a divisional filed as a direct result of a restriction requirement is shielded from ODP over the parent, so the docket must record *why* a divisional was filed to know whether the safe harbor applies.

**Operational Action:** When an Office action cites obviousness-type double patenting, open two linked deadlines — the response window and the terminal-disclaimer preparation — and record the exact reference patent, the § 1.321 fee, and the common-ownership assertion. Flag any divisional whose safe-harbor basis is undocumented, because an unproven safe harbor is an unresolved ODP exposure.

## Patent-Term Consequences

Two separate clocks run on a continuing application, and conflating them is a frequent and expensive error. The **20-year term** under 35 U.S.C. § 154(a)(2) is measured from the earliest U.S. non-provisional filing date to which the application claims benefit under § 120, § 121, § 365(c), or § 386(c). This means a continuation or CIP filed years after the parent does *not* get a fresh 20-year term — its expiry is pinned to the parent's filing date. A CIP that adds significant new matter therefore buys a shorter effective term for that new matter: the term counts from the old parent date even though the new claims are only entitled to the later CIP filing date for prior-art purposes.

That prior-art clock is the **effective filing date**, and it moves the opposite way for a CIP: newly added matter gets the later CIP date, which is worse for term-relative coverage but is what the law provides. The interaction with [Patent Term Adjustment Calculation](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/patent-term-adjustment-calculation/) matters because PTA can restore some term lost to USPTO delay, but a terminal disclaimer caps the disclaimed patent at the reference patent's expiry regardless of any PTA earned — the disclaimer overrides the adjustment.

| Consequence | Continuation | Divisional | CIP |
|-------------|--------------|------------|-----|
| Adds new matter | No | No | Yes |
| Effective filing date | Parent (all claims) | Parent (all claims) | Split: parent for supported claims, CIP date for new matter |
| 20-year term measured from | Earliest parent | Earliest parent | Earliest parent |
| ODP over parent | Likely | § 121 safe harbor if restriction-based | Likely |
| Term after terminal disclaimer | Capped at reference patent | Capped at reference patent | Capped at reference patent |

**Operational Action:** Store the term-anchor date (earliest § 120 parent) separately from each claim's effective filing date, and re-derive projected expiry whenever a terminal disclaimer or PTA award lands. Never let a continuation's own filing date drive an expiry projection — the term clock started with the parent.

## Modeling the Family in Python

The reference model treats a family as a graph of typed benefit edges and validates both gates — copendency and the § 1.78 window — at the ingestion boundary with Pydantic, so a malformed family can never enter the ledger. Month arithmetic uses `dateutil.relativedelta`; timestamps are timezone-aware via `zoneinfo`. The `effective_filing_date` for a CIP is deliberately returned as unresolved until a per-claim support analysis is supplied.

```python
from __future__ import annotations

from datetime import date
from enum import Enum
from zoneinfo import ZoneInfo

from dateutil.relativedelta import relativedelta
from pydantic import BaseModel, Field, model_validator

US_EASTERN = ZoneInfo("America/New_York")


class BenefitType(str, Enum):
    CONTINUATION = "CONTINUATION"   # same disclosure, new claims
    DIVISIONAL = "DIVISIONAL"       # claims restricted out (35 USC 121)
    CIP = "CIP"                     # adds new matter -> split effective date


class ContinuingApplication(BaseModel):
    """One continuing-application edge to its immediate parent."""
    application_number: str = Field(pattern=r"^\d{2}/\d{3},\d{3}$")
    benefit_type: BenefitType
    child_filing_date: date
    parent_application_number: str
    parent_filing_date: date
    # Terminal event on the parent that closes copendency (issue or abandonment):
    parent_terminated_on: date | None = None

    @model_validator(mode="after")
    def _child_after_parent(self) -> "ContinuingApplication":
        # A child cannot precede the application whose date it inherits.
        if self.child_filing_date < self.parent_filing_date:
            raise ValueError("child_filing_date precedes parent_filing_date")
        return self

    def is_copending(self) -> bool:
        """35 U.S.C. 120: child filed on or before the parent's terminal event."""
        if self.parent_terminated_on is None:
            return True  # parent still pending -> copendency intact
        return self.child_filing_date <= self.parent_terminated_on

    def benefit_claim_deadline(self) -> date:
        """37 CFR 1.78(d)(3): later of 4 mo from child or 16 mo from parent."""
        four_months = self.child_filing_date + relativedelta(months=4)
        sixteen_months = self.parent_filing_date + relativedelta(months=16)
        return max(four_months, sixteen_months)

    def effective_filing_date(self) -> date | None:
        """Continuation/divisional inherit the parent date; a CIP is unresolved
        until a per-claim written-description analysis (35 USC 112(a)) is run."""
        if self.benefit_type is BenefitType.CIP:
            return None  # split date -> resolve per claim, never per application
        return self.parent_filing_date
```

The `benefit_claim_deadline` returns the later of the two anchors exactly as § 1.78(d)(3) prescribes, and `effective_filing_date` refuses to answer for a CIP because a single application-level date would be a lie for any claim reading on new matter. Downstream, the copendency traversal in [Copendency Requirements for Continuation Applications](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/continuation-cip-deadline-tracking/copendency-requirements-for-continuation-applications/) walks a chain of these edges, and the mapping of raw USPTO continuity data onto this model is governed by the [USPTO Data Schema Mapping](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/uspto-data-schema-mapping/) specification.

**Operational Action:** Validate every continuing-application edge at ingestion and reject any child predating its parent. Persist the copendency result, the § 1.78 deadline, and — for CIPs — an explicit `null` effective date that forces the per-claim analysis rather than papering over it with the parent's date.

## Operational Checklist

- [ ] Every continuing-application relationship is stored as a typed edge (`CONTINUATION`/`DIVISIONAL`/`CIP`), not a generic parent pointer.
- [ ] The parent's issue-fee payment opens a hard copendency deadline dated to the projected issue date, escalated as statutory/unrecoverable.
- [ ] The § 1.78 benefit-claim deadline is computed as the later of four months from child filing and sixteen months from parent filing, using calendar-accurate month math.
- [ ] The family is modeled as a directed graph and revalidated on every event that touches a link.
- [ ] Each CIP node carries an unresolved (split) effective date until a per-claim § 112(a) support analysis is recorded.
- [ ] Every ODP-triggering Office action opens a linked response window and terminal-disclaimer preparation task with the correct reference patent and § 1.321 fee.
- [ ] Restriction-based divisionals record their § 121 safe-harbor basis so ODP exposure can be cleared.
- [ ] The 20-year term anchor (earliest parent) is stored separately from each claim's effective filing date, and projected expiry is re-derived on any terminal disclaimer or PTA award.

## Frequently Asked Questions

<details>
<summary>Can a continuation be filed the same day the parent patent issues?</summary>
<div class="details-body">
Yes. A patent grants at the beginning of its issue date, and 35 U.S.C. § 120 requires the child to be filed "before the patenting" of the parent, which the USPTO reads as on or before the issue date. A continuation filed on the issue date is copending; one filed the next day is not, and its § 120 benefit claim is void with no petition to cure it. Because the margin is a single day, the parent's issue-fee payment should trigger a hard, unrecoverable copendency deadline dated to the projected grant.
</div>
</details>

<details>
<summary>Does a CIP get a full new 20-year patent term for its added matter?</summary>
<div class="details-body">
No. Under 35 U.S.C. § 154(a)(2) the 20-year term runs from the earliest U.S. non-provisional filing date the application claims benefit to, so a CIP's expiry is pinned to the original parent's filing date. The new matter is worse off in both directions: it gets only the CIP's later filing date as its effective date for prior-art purposes under § 102, while its term is still measured from the old parent. The docket must store the term anchor and the effective filing date as separate values.
</div>
</details>

<details>
<summary>When exactly must the benefit claim to a prior application be made?</summary>
<div class="details-body">
Under 37 CFR § 1.78(d)(3), the specific reference in the application data sheet must be filed within the later of four months from the actual filing date of the later application or sixteen months from the filing date of the prior application. For a continuation filed within a year of its parent, the sixteen-month anchor is later and controls; for one filed near the parent's grant, the four-month anchor controls. Missing the window is recoverable only by an unintentional-delay petition under § 1.78(c) with a fee.
</div>
</details>

<details>
<summary>How does a terminal disclaimer interact with patent term adjustment?</summary>
<div class="details-body">
A terminal disclaimer under 37 CFR § 1.321 caps the disclaimed patent's expiry at the referenced patent's expiration date, and that cap overrides any patent term adjustment the application earned. So a continuation can accrue PTA for USPTO delay and still expire on the reference patent's date because the disclaimer disclaims the excess term. The docket should re-derive projected expiry whenever either a terminal disclaimer or a PTA award is recorded, treating the disclaimer as the binding ceiling.
</div>
</details>

<details>
<summary>Is a divisional protected from a double-patenting rejection over its parent?</summary>
<div class="details-body">
Only if it qualifies for the 35 U.S.C. § 121 safe harbor, which shields a divisional filed as a direct result of a restriction requirement from a double-patenting rejection based on the parent, provided the claims stay consonant with the restriction. If the divisional was filed voluntarily rather than in response to a restriction, or the claims drift across the restriction line, the safe harbor does not apply and an obviousness-type double patenting rejection is likely. The docket must record the restriction basis to know which case applies.
</div>
</details>

## Related

- [Core Docketing Architecture & Deadline Types](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/) — the reference architecture and taxonomy this tracking model plugs into.
- [Priority Claim Chain Validation](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/priority-claim-chain-validation/) — traversal and break detection across the typed family graph.
- [Patent Term Adjustment Calculation](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/patent-term-adjustment-calculation/) — how term is measured and adjusted for a continuing application.
- [Tracking Terminal Disclaimer Deadlines](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/continuation-cip-deadline-tracking/tracking-terminal-disclaimer-deadlines/) — flagging ODP actions and the disclaimer response window.
- [Copendency Requirements for Continuation Applications](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/continuation-cip-deadline-tracking/copendency-requirements-for-continuation-applications/) — validating copendency across a multi-generation family.

↑ Back to [Core Docketing Architecture & Deadline Types](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/)

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "Track deadlines for continuation, divisional, and CIP applications",
  "description": "Model a continuing patent family and track copendency, the benefit-claim window, priority-chain integrity, double-patenting exposure, and term consequences.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Record the continuing-application type", "text": "Store each relationship as a typed benefit edge — continuation, divisional, or CIP — because the type selects the effective-date rule, the double-patenting rule, and the section 121 safe-harbor logic."},
    {"@type": "HowToStep", "position": 2, "name": "Guard the copendency gate", "text": "Open a hard, unrecoverable deadline dated to the parent's projected issue date when its issue fee is paid, because 35 U.S.C. 120 voids the benefit claim if the child is filed after the parent grants or is abandoned."},
    {"@type": "HowToStep", "position": 3, "name": "Compute the benefit-claim window", "text": "Under 37 CFR 1.78(d)(3), take the later of four months from the child's filing date or sixteen months from the parent's filing date, and alarm it as a petition-recoverable procedural deadline."},
    {"@type": "HowToStep", "position": 4, "name": "Resolve effective filing dates", "text": "Give continuations and divisionals the parent's date for all claims, and treat every CIP as carrying a split date that must be resolved per claim by a written-description analysis under 35 U.S.C. 112(a)."},
    {"@type": "HowToStep", "position": 5, "name": "Track double patenting and term", "text": "On an obviousness-type double patenting action, open a response window and a terminal-disclaimer task under 37 CFR 1.321, and store the earliest-parent term anchor separately so the 20-year term and any terminal-disclaimer cap are re-derived correctly."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "Can a continuation be filed the same day the parent patent issues?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. A patent grants at the beginning of its issue date, and 35 U.S.C. 120 requires the child to be filed before the patenting of the parent, which the USPTO reads as on or before the issue date. A continuation filed on the issue date is copending; one filed the next day is not and its benefit claim is void with no petition to cure it, so the parent's issue-fee payment should trigger a hard copendency deadline."}},
    {"@type": "Question", "name": "Does a CIP get a full new 20-year patent term for its added matter?", "acceptedAnswer": {"@type": "Answer", "text": "No. Under 35 U.S.C. 154(a)(2) the 20-year term runs from the earliest U.S. non-provisional filing date the application claims benefit to, so a CIP's expiry is pinned to the original parent's filing date. The new matter gets only the CIP's later effective filing date for prior-art purposes while its term is still measured from the old parent, so the docket must store the term anchor and the effective filing date separately."}},
    {"@type": "Question", "name": "When exactly must the benefit claim to a prior application be made?", "acceptedAnswer": {"@type": "Answer", "text": "Under 37 CFR 1.78(d)(3) the specific reference must be filed within the later of four months from the actual filing date of the later application or sixteen months from the filing date of the prior application. For a continuation filed within a year of its parent the sixteen-month anchor controls; near the parent's grant the four-month anchor controls. Missing the window is recoverable only by an unintentional-delay petition with a fee."}},
    {"@type": "Question", "name": "How does a terminal disclaimer interact with patent term adjustment?", "acceptedAnswer": {"@type": "Answer", "text": "A terminal disclaimer under 37 CFR 1.321 caps the disclaimed patent's expiry at the referenced patent's expiration date, and that cap overrides any patent term adjustment earned. A continuation can accrue PTA for USPTO delay and still expire on the reference patent's date, so the docket should re-derive projected expiry whenever a terminal disclaimer or a PTA award is recorded."}},
    {"@type": "Question", "name": "Is a divisional protected from a double-patenting rejection over its parent?", "acceptedAnswer": {"@type": "Answer", "text": "Only if it qualifies for the 35 U.S.C. 121 safe harbor, which shields a divisional filed as a direct result of a restriction requirement from a double-patenting rejection based on the parent, provided the claims stay consonant with the restriction. A voluntarily filed divisional, or one whose claims drift across the restriction line, does not get the safe harbor and likely faces an obviousness-type double patenting rejection."}}
  ]
}
</script>
