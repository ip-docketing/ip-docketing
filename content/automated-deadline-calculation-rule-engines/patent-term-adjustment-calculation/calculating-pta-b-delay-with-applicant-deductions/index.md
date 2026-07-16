---
title: "Calculating PTA B-Delay with Applicant Deductions"
description: "A focused walkthrough of the PTA B-delay term under 35 U.S.C. § 154(b)(1)(B) — the three-year pendency guarantee, the periods excluded from it (RCE, appeal, secrecy), and the applicant-delay deductions under 37 CFR § 1.704, with one Python function that computes B-delay net of both."
slug: calculating-pta-b-delay-with-applicant-deductions
type: reference
breadcrumb: "Calculating PTA B-Delay with Applicant Deductions"
datePublished: 2026-07-16
dateModified: 2026-07-16
---

# Calculating PTA B-Delay with Applicant Deductions

B-delay is the component of Patent Term Adjustment that compensates an applicant for total prosecution pendency exceeding three years, under [35 U.S.C. § 154(b)(1)(B)](https://www.uspto.gov/web/offices/pac/mpep/s2730.html) — but the raw count of days past the three-year mark is only the starting point. Statutory exclusions carve time back out of the window, and applicant-delay deductions under [37 CFR § 1.704](https://www.ecfr.gov/current/title-37/section-1.704) subtract further, so the number that actually reaches the patent is the raw window less both.

B-delay is usually the largest single PTA term and the one the USPTO most often miscounts, which makes an independent recomputation worth the effort. This page isolates the B-delay arithmetic from the fuller [Patent Term Adjustment Calculation](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/patent-term-adjustment-calculation/) treatment: what the three-year guarantee measures, exactly what is excluded from its window, how § 1.704 applicant deductions bite against it, and one Python function that computes the net. Getting B-delay right is what keeps the adjusted expiry — and every maintenance date derived from it — defensible.

<svg viewBox="0 0 960 360" role="img" aria-labelledby="bd-title bd-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="bd-title">B-delay as the pendency window beyond three years, reduced by excluded periods and applicant delay</title>
  <desc id="bd-desc">A timeline runs from the filing or 35 U.S.C. 371 date on the left to the issue date on the right. A dashed marker at three years from filing splits the pendency bar: everything before it is within the guarantee and contributes zero days, while everything after it, up to issue, is the raw B-delay window of days beyond three years. Two deduction bars sit below the window: RCE time excluded under section 154(b)(1)(B)(i), and applicant delay under 37 CFR 1.704(b), each carved out of the window. The result box at the bottom states that net B-delay equals the window minus the excluded RCE time minus the applicant-delay days, which is then summed with the A and C delays and netted for overlap.</desc>
  <defs>
    <marker id="bd-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <!-- markers -->
  <text x="100" y="104" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.75">Filing / § 371 date</text>
  <line x1="100" y1="112" x2="100" y2="170" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.5"/>
  <text x="430" y="54" text-anchor="middle" font-size="10.5" font-weight="600" fill="currentColor">3-year guarantee</text>
  <text x="430" y="68" text-anchor="middle" font-size="8.5" fill="currentColor" fill-opacity="0.72">§ 154(b)(1)(B)</text>
  <line x1="430" y1="72" x2="430" y2="240" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4" stroke-dasharray="4 3"/>
  <text x="820" y="104" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.75">Issue date</text>
  <line x1="820" y1="112" x2="820" y2="170" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.5"/>
  <!-- pendency bar -->
  <rect x="100" y="118" width="330" height="48" rx="8" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <text x="265" y="146" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.8">within 3-yr guarantee: 0 days</text>
  <rect x="430" y="118" width="390" height="48" rx="8" fill="var(--teal,#2e6f7a)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <text x="625" y="140" text-anchor="middle" font-size="11" font-weight="700" fill="var(--paper,#fbfaf6)">raw B-delay window</text>
  <text x="625" y="156" text-anchor="middle" font-size="9" fill="var(--paper,#fbfaf6)" fill-opacity="0.85">days beyond 3 years</text>
  <!-- deduction bars -->
  <line x1="530" y1="166" x2="530" y2="196" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.3" stroke-dasharray="3 3"/>
  <line x1="710" y1="166" x2="710" y2="196" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.3" stroke-dasharray="3 3"/>
  <rect x="470" y="196" width="120" height="38" rx="8" fill="var(--gold,#c9962b)" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.3"/>
  <text x="530" y="214" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">&#8722; RCE time</text>
  <text x="530" y="228" text-anchor="middle" font-size="8" fill="currentColor" fill-opacity="0.82">§ 154(b)(1)(B)(i)</text>
  <rect x="640" y="196" width="140" height="38" rx="8" fill="var(--plum,#6a3a72)" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.3"/>
  <text x="710" y="214" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--paper,#fbfaf6)">&#8722; applicant delay</text>
  <text x="710" y="228" text-anchor="middle" font-size="8" fill="var(--paper,#fbfaf6)" fill-opacity="0.85">37 CFR 1.704(b)</text>
  <!-- net box -->
  <rect x="250" y="280" width="460" height="56" rx="12" fill="var(--ink,#1f3a68)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.6"/>
  <text x="480" y="306" text-anchor="middle" font-size="11" font-weight="700" fill="var(--paper,#fbfaf6)">Net B-delay = window &#8722; RCE &#8722; applicant-delay days</text>
  <text x="480" y="326" text-anchor="middle" font-size="9" fill="var(--paper,#fbfaf6)" fill-opacity="0.85">then summed with A and C, netted for overlap</text>
  <!-- deduction -> net arrows -->
  <path d="M530 234C500 256 470 260 445 280" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5" marker-end="url(#bd-arrow)"/>
  <path d="M710 234C660 258 600 264 560 280" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5" marker-end="url(#bd-arrow)"/>
</svg>

## Why B-Delay Is the Hardest PTA Term

A-delays are event-anchored: each is the gap between a specific Office action and its guarantee date, and once you have the two dates the arithmetic is trivial. B-delay is different because it is *cumulative and porous*. It measures total pendency against a single three-year line, but the statute then punches holes in that window for whole categories of time — continued examination, adversarial proceedings, and applicant-requested delay — and § 1.704 subtracts still more for reasonable-efforts failures. Every one of those carve-outs is a date range that has to be resolved from the file history, and a single mishandled range moves the term by weeks.

The stakes are asymmetric. Understate B-delay and the patent loses enforceable life the applicant was owed; overstate it and the Office rejects the figure, or worse, an adjustment that survives to grant becomes a validity target. The USPTO's own determination is not a safe default here — the treatment of RCE time in particular has been litigated repeatedly, and the Office has recomputed thousands of patents after losing. An independent B-delay computation from the raw dates is the only way to know the printed number is right.

**Operational Action:** Resolve every excluded and deducted period as an explicit date range with its own citation, not as a lump-sum "days off" figure. Only ranges can be audited against the file history and challenged individually when the Office and your engine disagree.

## What Is Excluded from the B-Delay Window

The three-year guarantee under § 154(b)(1)(B) does not count all pendency. The statute excludes three kinds of time from the window before any applicant deduction is applied, and [37 CFR § 1.703(b)](https://www.ecfr.gov/current/title-37/section-1.703) sets out how the period is computed.

| Excluded period | Authority | Note |
|-----------------|-----------|------|
| Time consumed by continued examination (RCE) | § 154(b)(1)(B)(i) | Excluded only up to allowance, per *Novartis v. Lee* (Fed. Cir. 2014) |
| Interference / derivation, secrecy order, appellate review | § 154(b)(1)(B)(ii) | Same periods also generate C-delay; watch for double effect |
| Any time consumed by applicant-requested delay | § 154(b)(1)(B)(iii) | Distinct from § 1.704 reasonable-efforts deductions |

The RCE exclusion is the perennial trap. The Office long treated *all* time after an RCE was filed — through to issuance — as excluded from B-delay. The Federal Circuit in *Novartis v. Lee* rejected that: RCE time is excluded only up to the mailing of the notice of allowance. Any time *after* allowance, even if an RCE was filed earlier in prosecution, counts toward B-delay. A B-delay engine that excludes RCE time all the way to issue silently understates the term on every case with a late-prosecution RCE.

**Operational Action:** Cap the RCE exclusion at the notice-of-allowance date, never the issue date. Store the allowance date as a first-class file-history event so the exclusion range is bounded correctly under *Novartis*.

## Applicant Deductions Against B-Delay

After the exclusions define the window, applicant-delay deductions under [37 CFR § 1.704](https://www.ecfr.gov/current/title-37/section-1.704) reduce the adjustment further. The most common is § 1.704(b): where an applicant takes more than three months to reply to an Office action or notice, PTA is reduced by the days from the end of that three-month period to the date the reply was actually filed. Section 1.704(c) then lists a long series of additional reductions — a late issue-fee payment, a supplemental reply, a paper filed after a notice of allowance, submission of an information disclosure statement after a reply, and abandonment followed by revival, among others.

Two points matter for a correct computation. First, these deductions are *not* the same as the § 154(b)(1)(B)(iii) applicant-requested-delay exclusion; the exclusion removes time from the pendency window, while the § 1.704 deduction subtracts from the computed adjustment. They can both apply, and they are recorded separately. Second, the deductions are applied to the net adjustment after overlap, and applicant delay can drive the total PTA to zero — but never below it. A B-delay of 200 days with 250 days of applicant delay yields zero PTA, not negative fifty.

**Operational Action:** Keep the § 154(b)(1)(B)(iii) exclusion and the § 1.704 deduction as separate signed inputs. Conflating them either double-subtracts the same applicant conduct or misses one of the two effects entirely.

## One Function: B-Delay Net of Deductions

The function below computes net B-delay from the file-history dates. It resolves the three-year guarantee with calendar-correct arithmetic, bounds the RCE exclusion at allowance per *Novartis*, subtracts the other excluded periods and the § 1.704 applicant deductions, and floors the result at zero. It is pure and returns the components so each can be audited.

```python
from __future__ import annotations

from datetime import date

from dateutil.relativedelta import relativedelta
from pydantic import BaseModel, Field, model_validator


class BDelayInputs(BaseModel):
    """File-history dates and periods needed for the B-delay term."""
    filing_date: date                       # actual US filing or 35 USC 371 date
    allowance_date: date                    # notice of allowance mail date
    issue_date: date
    rce_filed_date: date | None = None       # request for continued examination
    other_excluded_days: int = Field(default=0, ge=0)   # interference/secrecy/appeal
    applicant_deduction_days: int = Field(default=0, ge=0)  # 37 CFR 1.704 total

    @model_validator(mode="after")
    def _chronology(self) -> "BDelayInputs":
        if not (self.filing_date <= self.allowance_date <= self.issue_date):
            raise ValueError("filing <= allowance <= issue must hold")
        if self.rce_filed_date and not (
            self.filing_date <= self.rce_filed_date <= self.allowance_date
        ):
            raise ValueError("RCE date must fall between filing and allowance")
        return self


def net_b_delay(inp: BDelayInputs) -> dict[str, int]:
    """Net B-delay = (pendency over 3 years) - excluded time - applicant delay."""
    guarantee = inp.filing_date + relativedelta(years=3)          # 3-year line
    raw_window = max(0, (inp.issue_date - guarantee).days)        # days past 3 yrs

    # RCE time is excluded only UP TO allowance (Novartis v. Lee), never to issue.
    rce_excluded = 0
    if inp.rce_filed_date is not None:
        rce_excluded = max(0, (inp.allowance_date - inp.rce_filed_date).days)

    excluded = rce_excluded + inp.other_excluded_days
    window_after_exclusions = max(0, raw_window - excluded)
    net = max(0, window_after_exclusions - inp.applicant_deduction_days)
    return {
        "raw_window": raw_window,
        "rce_excluded": rce_excluded,
        "other_excluded": inp.other_excluded_days,
        "applicant_deduction": inp.applicant_deduction_days,
        "net_b_delay": net,   # floored at zero
    }
```

Worked through a concrete case — filed 15 January 2019, allowed 1 May 2022, issued 15 July 2022, an RCE filed 1 February 2022, 30 other excluded days, and 46 days of applicant deduction — the raw window is 181 days past the three-year line, the RCE exclusion is the 89 days from 1 February to 1 May 2022, and net B-delay is `181 − 89 − 30 − 46 = 16` days. The regression suite pins each component:

```python
from datetime import date


def test_net_b_delay_components() -> None:
    inp = BDelayInputs(
        filing_date=date(2019, 1, 15),
        allowance_date=date(2022, 5, 1),
        issue_date=date(2022, 7, 15),
        rce_filed_date=date(2022, 2, 1),
        other_excluded_days=30,
        applicant_deduction_days=46,
    )
    result = net_b_delay(inp)
    assert result["raw_window"] == 181
    assert result["rce_excluded"] == 89
    assert result["net_b_delay"] == 16


def test_deductions_floor_at_zero() -> None:
    inp = BDelayInputs(
        filing_date=date(2019, 1, 15),
        allowance_date=date(2022, 5, 1),
        issue_date=date(2022, 7, 15),
        applicant_deduction_days=500,   # exceeds the window
    )
    assert net_b_delay(inp)["net_b_delay"] == 0
```

**Operational Action:** Store the allowance date and each RCE date as explicit events so the *Novartis*-bounded exclusion recomputes correctly, and assert the raw window, the RCE exclusion, and the net separately in tests — a regression that mis-bounds the RCE exclusion is invisible if you only check the net.

## Known Gotchas

- **Excluding RCE time all the way to issue.** The single most common B-delay error. After *Novartis v. Lee*, RCE exclusion stops at the notice of allowance; time after allowance counts. Bound the exclusion at the allowance date.
- **Using the international filing date for a national-stage case.** The B-delay clock starts at the [35 U.S.C. § 371](https://www.uspto.gov/web/offices/pac/mpep/s2730.html) date, not the PCT filing date. Resolve the correct anchor before computing the three-year line.
- **Merging the exclusion and the deduction.** The § 154(b)(1)(B)(iii) applicant-requested-delay exclusion and the § 1.704 reasonable-efforts deduction are distinct and can both apply. Keep them as separate inputs so neither is missed or double-counted.
- **Forgetting the overlap step.** Net B-delay is not the final PTA. It is summed with A and C delays and then reduced by the days that overlap under the rule set out in the parent [Patent Term Adjustment Calculation](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/patent-term-adjustment-calculation/). B-delay net of deductions is an intermediate, not the answer printed on the patent.
- **Letting B-delay go negative.** Exclusions and deductions can exceed the raw window. The term floors at zero; a negative intermediate is a bug, not a valid input to the sum.

## Frequently Asked Questions

<details>
<summary>How is the B-delay window measured?</summary>
<div class="details-body">
It is the number of calendar days between the date three years after the actual US filing (or 35 U.S.C. § 371) date and the issue date, using calendar-correct month and year arithmetic rather than a 1,095-day approximation. Days before the three-year line contribute nothing; only pendency beyond three years enters the window, and exclusions and applicant deductions then reduce it.
</div>
</details>

<details>
<summary>Is all time after an RCE excluded from B-delay?</summary>
<div class="details-body">
No. The USPTO once treated all post-RCE time through issuance as excluded, but the Federal Circuit in <em>Novartis v. Lee</em> held that RCE time is excluded only up to the mailing of the notice of allowance. Any time after allowance counts toward B-delay even if an RCE was filed earlier. Bounding the RCE exclusion at the issue date instead of the allowance date understates the term.
</div>
</details>

<details>
<summary>What is the difference between a B-delay exclusion and an applicant deduction?</summary>
<div class="details-body">
An exclusion under 35 U.S.C. § 154(b)(1)(B) removes a period — RCE time, interference, secrecy, applicant-requested delay — from the pendency window before the window is even sized. An applicant deduction under 37 CFR § 1.704 subtracts days from the computed adjustment for reasonable-efforts failures such as a reply filed more than three months out. Both can apply to the same case, and they are recorded separately so neither is double-counted.
</div>
</details>

<details>
<summary>Can applicant delay make B-delay negative?</summary>
<div class="details-body">
No. Exclusions and § 1.704 deductions can exceed the raw window, but net B-delay floors at zero — a patent never loses term through PTA. A case with a 181-day window and 250 days of combined exclusions and deductions yields zero B-delay, and the computation must clamp rather than carry a negative into the A-plus-B-plus-C sum.
</div>
</details>

## Related

- [Patent Term Adjustment Calculation](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/patent-term-adjustment-calculation/) — the parent framework that sums A, B, and C and nets overlap.
- [National Phase Entry Date Logic](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/national-phase-entry-date-logic/) — the § 371 anchor the three-year clock starts from.
- [Maintenance Fee Docketing](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/maintenance-fee-docketing/) — the annuity windows the adjusted expiry resets.
- [Automated Deadline Calculation & Rule Engines](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/) — the engine this term feeds.

↑ Back to [Patent Term Adjustment Calculation](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/patent-term-adjustment-calculation/)

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "Calculate PTA B-delay with applicant deductions",
  "description": "Compute the B-delay term of Patent Term Adjustment by sizing the three-year pendency window, subtracting excluded periods, and applying 37 CFR 1.704 applicant deductions.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Size the three-year window", "text": "Measure the calendar days between three years after the filing or 371 date and the issue date; only pendency beyond three years enters the window."},
    {"@type": "HowToStep", "position": 2, "name": "Exclude RCE time up to allowance", "text": "Subtract time consumed by continued examination, bounded at the notice of allowance date per Novartis v. Lee, not the issue date."},
    {"@type": "HowToStep", "position": 3, "name": "Exclude adversarial and requested-delay periods", "text": "Subtract interference, secrecy, appellate-review time, and any applicant-requested delay under section 154(b)(1)(B)."},
    {"@type": "HowToStep", "position": 4, "name": "Apply applicant deductions", "text": "Reduce the window by reasonable-efforts failures under 37 CFR 1.704, such as a reply filed more than three months after an Office action."},
    {"@type": "HowToStep", "position": 5, "name": "Floor at zero and hand to the sum", "text": "Clamp net B-delay at zero and pass it to the A-plus-B-plus-C sum and overlap step rather than treating it as final PTA."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "How is the B-delay window measured?", "acceptedAnswer": {"@type": "Answer", "text": "It is the number of calendar days between the date three years after the actual US filing or 35 U.S.C. 371 date and the issue date, using calendar-correct arithmetic rather than a 1,095-day approximation. Days before the three-year line contribute nothing; only pendency beyond three years enters the window, and exclusions and applicant deductions then reduce it."}},
    {"@type": "Question", "name": "Is all time after an RCE excluded from B-delay?", "acceptedAnswer": {"@type": "Answer", "text": "No. The USPTO once treated all post-RCE time through issuance as excluded, but the Federal Circuit in Novartis v. Lee held that RCE time is excluded only up to the mailing of the notice of allowance. Any time after allowance counts toward B-delay even if an RCE was filed earlier, so bounding the exclusion at the issue date understates the term."}},
    {"@type": "Question", "name": "What is the difference between a B-delay exclusion and an applicant deduction?", "acceptedAnswer": {"@type": "Answer", "text": "An exclusion under 35 U.S.C. 154(b)(1)(B) removes a period — RCE, interference, secrecy, applicant-requested delay — from the pendency window before it is sized. An applicant deduction under 37 CFR 1.704 subtracts days from the computed adjustment for reasonable-efforts failures such as a reply filed more than three months out. Both can apply and are recorded separately so neither is double-counted."}},
    {"@type": "Question", "name": "Can applicant delay make B-delay negative?", "acceptedAnswer": {"@type": "Answer", "text": "No. Exclusions and 37 CFR 1.704 deductions can exceed the raw window, but net B-delay floors at zero — a patent never loses term through PTA. A case with a 181-day window and 250 days of combined exclusions and deductions yields zero B-delay, and the computation must clamp rather than carry a negative into the A-plus-B-plus-C sum."}}
  ]
}
</script>
