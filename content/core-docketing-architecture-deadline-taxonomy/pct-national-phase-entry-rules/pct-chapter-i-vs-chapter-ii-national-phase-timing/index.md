---
title: "PCT Chapter I vs Chapter II National Phase Timing"
description: How the PCT Chapter I route (Article 22, 30 months) and the Chapter II route (a demand under Article 31 by the Rule 54bis deadline, national phase under Article 39) affect national-phase timing after the 2002 harmonization.
slug: pct-chapter-i-vs-chapter-ii-national-phase-timing
type: reference
breadcrumb: "PCT Chapter I vs Chapter II National Phase Timing"
datePublished: 2026-07-16
dateModified: 2026-07-16
---

# PCT Chapter I vs Chapter II National Phase Timing

The PCT gives an applicant two procedural routes through the international phase — Chapter I, which ends in national entry under Article 22, and Chapter II, which adds a demand for international preliminary examination under Article 31 before national entry under Article 39 — and for decades the choice between them controlled whether national phase fell due at 20 or 30 months. This page explains what each route actually times, the Rule 54bis deadline that governs when a demand must be filed, and why, since the 2002 harmonization, the demand no longer buys extra national-phase time in most offices.

For a docketing system, the practical question is narrow but easy to get wrong: does the presence or absence of a Chapter II demand change the national-phase entry deadline this engine should emit? The honest modern answer is *almost never* — but the two routes still generate genuinely different intermediate deadlines that must be tracked. This sits beneath the [PCT National Phase Entry Rules](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/) framework and complements the office-level split covered in [USPTO vs EPO National Phase Entry Differences](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/uspto-vs-epo-national-phase-entry-differences/).

## What Each Route Times

Chapter I is the default. If the applicant does nothing beyond the international application and its search, national phase is entered under [PCT Article 22](https://www.wipo.int/pct/en/texts/articles/a22.html), whose amended text sets a 30-month period from the earliest priority date.

Chapter II is elective. The applicant files a *demand* for international preliminary examination under [PCT Article 31](https://www.wipo.int/pct/en/texts/articles/a31.html), which triggers a substantive examination by the International Preliminary Examining Authority and produces an International Preliminary Report on Patentability (Chapter II). National phase for a Chapter II application is entered under [PCT Article 39](https://www.wipo.int/pct/en/texts/articles/a39.html), which prescribes a period of at least 30 months from priority; some offices, notably the EPO under Rule 159(1) EPC, set 31 months.

| Aspect | Chapter I | Chapter II |
|---|---|---|
| **Elective act** | None (default route) | File a demand for IPE |
| **Governing article** | Article 22 | Article 31 (demand) → Article 39 (entry) |
| **Demand deadline** | N/A | Rule 54bis: later of 3 months from ISR/WO or 22 months from priority |
| **National-phase period** | 30 months from priority | 30 months from priority (Art. 39 floor) |
| **Extra time from the route?** | Baseline | No, not since 2002 for most offices |
| **What it produces** | ISR + written opinion (Chapter I) | IPRP Chapter II (examined opinion) |

**Operational Action:** Key the national-phase entry deadline off the designated office's rule record, not off a "demand filed" flag — for a modern application the demand changes what report is on file, not when national phase is due.

## The Rule 54bis Demand Deadline

If a client wants Chapter II, the one hard intermediate deadline is when the demand must be filed. [PCT Rule 54bis](https://www.wipo.int/pct/en/texts/rules/r54bis.html) sets it as the later of two dates: three months from the date of transmittal of the international search report and the written opinion, or 22 months from the priority date. Miss it and the right to demand international preliminary examination is lost, even though national phase itself remains available under Chapter I.

Because the deadline is a *maximum* of two candidate dates, a fixed "22 months" reminder is wrong whenever the search report arrives late — the three-months-from-ISR branch can fall after the 22-month mark. Compute both and take the later:

```python
from datetime import date
from dateutil.relativedelta import relativedelta

def demand_deadline(priority: date, isr_transmittal: date | None) -> date:
    """Rule 54bis: the later of 3 months from ISR/written-opinion transmittal
    or 22 months from the priority date. A late ISR pushes the deadline out."""
    twenty_two_months = priority + relativedelta(months=22)
    if isr_transmittal is None:
        # No ISR transmitted yet: the 22-month branch is the only fixed anchor.
        return twenty_two_months
    three_months_from_isr = isr_transmittal + relativedelta(months=3)
    return max(twenty_two_months, three_months_from_isr)

# Priority 2024-01-10 -> 22-month branch = 2025-11-10.
# ISR transmitted late on 2025-09-15 -> 3-month branch = 2025-12-15 (later, wins).
assert demand_deadline(date(2024, 1, 10), date(2025, 9, 15)) == date(2025, 12, 15)
# ISR on time on 2024-06-01 -> 3-month branch = 2024-09-01 (earlier); 22 mo wins.
assert demand_deadline(date(2024, 1, 10), date(2024, 6, 1)) == date(2025, 11, 10)
```

<svg viewBox="0 0 880 372" role="img" aria-labelledby="ch12-title ch12-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="ch12-title">Chapter I and Chapter II national-phase timelines compared from one priority date</title>
  <desc id="ch12-desc">Two parallel timelines run from a shared priority date at month zero. The upper lane is Chapter I with no demand: it advances directly to a 30-month national-phase entry under PCT Article 22. The lower lane is Chapter II: it advances first to a demand for international preliminary examination under Article 31, which must be filed by the Rule 54bis deadline, defined as the later of three months from transmittal of the international search report and written opinion or 22 months from priority, and then to a 30-month national-phase entry under Article 39, which some offices such as the EPO set at 31 months. A note at the bottom records that since the 2002 amendment Article 22 was raised to 30 months, so the demand no longer buys extra national-phase time for most offices.</desc>
  <defs>
    <marker id="ch12-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <text x="60" y="28" font-size="10.5" font-weight="700" letter-spacing="0.05em" fill="currentColor" fill-opacity="0.6">TWO PCT ROUTES FROM ONE PRIORITY DATE</text>
  <!-- Lane 1 : Chapter I -->
  <text x="60" y="64" font-size="11.5" font-weight="700" fill="var(--ink,#1f3a68)">Chapter I &#183; no demand &#183; PCT Art. 22</text>
  <rect x="60" y="82" width="150" height="78" rx="12" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <circle cx="92" cy="112" r="13" fill="var(--ink,#1f3a68)"/>
  <text x="92" y="117" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">0</text>
  <text x="118" y="108" font-size="10" font-weight="700" fill="currentColor" fill-opacity="0.6">MONTH 0</text>
  <text x="118" y="127" font-size="12.5" font-weight="600" fill="currentColor">Priority</text>
  <text x="118" y="144" font-size="10" fill="currentColor" fill-opacity="0.72">base date</text>
  <path d="M210 121L548 121" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8" marker-end="url(#ch12-arrow)"/>
  <text x="379" y="113" text-anchor="middle" font-size="9.5" font-weight="600" fill="currentColor" fill-opacity="0.8">0 &#8594; 30 months &#183; no interim demand</text>
  <rect x="548" y="82" width="262" height="78" rx="12" fill="var(--paper,#fbfaf6)" stroke="var(--ink,#1f3a68)" stroke-opacity="0.7" stroke-width="1.8"/>
  <text x="568" y="110" font-size="12" font-weight="700" fill="var(--ink,#1f3a68)">30-MONTH NATIONAL PHASE</text>
  <text x="568" y="130" font-size="10.5" fill="currentColor">no demand required</text>
  <text x="568" y="150" font-size="9.5" fill="currentColor" fill-opacity="0.7">PCT Article 22</text>
  <!-- Lane 2 : Chapter II -->
  <text x="60" y="214" font-size="11.5" font-weight="700" fill="var(--teal,#2e6f7a)">Chapter II &#183; demand filed &#183; PCT Art. 31 &#8594; Art. 39</text>
  <rect x="60" y="232" width="150" height="78" rx="12" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <circle cx="92" cy="262" r="13" fill="var(--teal,#2e6f7a)"/>
  <text x="92" y="267" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">0</text>
  <text x="118" y="258" font-size="10" font-weight="700" fill="currentColor" fill-opacity="0.6">MONTH 0</text>
  <text x="118" y="277" font-size="12.5" font-weight="600" fill="currentColor">Priority</text>
  <text x="118" y="294" font-size="10" fill="currentColor" fill-opacity="0.72">base date</text>
  <path d="M210 271L352 271" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8" marker-end="url(#ch12-arrow)"/>
  <rect x="352" y="222" width="196" height="98" rx="12" fill="var(--paper-2,#f3eedf)" stroke="var(--plum,#6a3a72)" stroke-opacity="0.7" stroke-width="1.6"/>
  <text x="450" y="245" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--plum,#6a3a72)">DEMAND FOR IPE</text>
  <text x="450" y="263" text-anchor="middle" font-size="9.5" fill="currentColor">Chapter II &#183; PCT Art. 31</text>
  <text x="450" y="280" text-anchor="middle" font-size="9.5" fill="currentColor">file by Rule 54bis deadline:</text>
  <text x="450" y="296" text-anchor="middle" font-size="9.5" fill="currentColor">later of 3 mo from ISR/WO</text>
  <text x="450" y="311" text-anchor="middle" font-size="9.5" fill="currentColor">or 22 mo from priority</text>
  <path d="M548 271L628 271" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8" marker-end="url(#ch12-arrow)"/>
  <rect x="628" y="232" width="182" height="78" rx="12" fill="var(--paper,#fbfaf6)" stroke="var(--teal,#2e6f7a)" stroke-opacity="0.75" stroke-width="1.8"/>
  <text x="648" y="258" font-size="12" font-weight="700" fill="var(--teal,#2e6f7a)">30-MONTH ENTRY</text>
  <text x="648" y="277" font-size="10" fill="currentColor">Art. 39 floor &#183; EP 31 mo</text>
  <text x="648" y="296" font-size="9.5" fill="currentColor" fill-opacity="0.7">PCT Article 39</text>
  <!-- harmonization note -->
  <text x="60" y="352" font-size="10" font-weight="600" fill="var(--plum,#6a3a72)">Post-2002: Article 22 raised to 30 months &#8212; the demand no longer buys extra national-phase time for most offices.</text>
</svg>

**Operational Action:** Compute the Rule 54bis demand deadline as the later of the two branches and re-arm it whenever the ISR transmittal date arrives from the feed — a demand deadline hardcoded at 22 months is wrong every time the search report is late.

## The 2002 Harmonization and Why It Matters to Docketing

Before 1 April 2002, the split was consequential: Chapter I national entry under Article 22 fell due at 20 months, and the only way to reach 30 months was to file a Chapter II demand before the 19-month mark, which extended entry to 30 months under Article 39. Docketing systems of that era genuinely had to branch on whether a demand had been filed.

The 2002 amendment to Article 22(1) raised the Chapter I period to 30 months, aligning it with Article 39. For any application with an international filing date on or after 1 April 2002, the 30-month period applies whether or not a demand was filed. A small number of designated offices whose national law could not be amended in time filed reservations under Article 22, preserving the old 20/30-month split; those reservations have been progressively withdrawn, and the current status is published in the [WIPO PCT Contracting States table](https://www.wipo.int/pct/en/pct_contracting_states.html) and reservations notices. Treat that table as version-pinned input, not a constant.

The docketing consequence is a common bug: keying the national-phase window off `chapter_ii_demand` for a modern application over-counts by a month in the rare reserved office and, more often, simply carries dead logic. The [PCT 30/31-Month Deadline Calculators](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/pct-3031-month-deadline-calculators/) approach is authoritative here — the office rule file decides the window, and the demand flag is metadata about what report exists, not a timing input:

```python
from datetime import date
from dateutil.relativedelta import relativedelta
from dataclasses import dataclass

@dataclass(frozen=True)
class EntryTiming:
    national_phase_deadline: date
    demand_relevant_to_timing: bool  # True only for a reserved legacy office

def national_phase_timing(priority: date, office_months: int,
                          demand_filed: bool, office_reserved_20_30: bool) -> EntryTiming:
    """For a post-2002 application the demand does not move the deadline unless
    the designated office kept an Article 22 reservation."""
    deadline = priority + relativedelta(months=office_months)
    # The demand only affects timing in a legacy reserved office.
    demand_matters = office_reserved_20_30 and not demand_filed
    return EntryTiming(deadline, demand_matters)

# Modern office, 30-month window: demand filed or not, same national-phase date.
assert national_phase_timing(date(2024, 1, 10), 30, True, False).national_phase_deadline == date(2026, 7, 10)
assert national_phase_timing(date(2024, 1, 10), 30, False, False).national_phase_deadline == date(2026, 7, 10)
```

## When the Chapter II Demand Still Matters

Even though the demand rarely changes national-phase *timing*, it is far from irrelevant, and a docketing model should not discard it:

- **The Rule 54bis deadline is real and short.** If the client wants an examined IPRP Chapter II, missing the demand deadline forecloses that option irreversibly, so it must be docketed as its own tracked deadline distinct from national entry.
- **Article 34 amendments.** A demand opens the right to amend the claims, description, and drawings before the examining authority under Article 34, on a schedule tied to the international preliminary examination — deadlines worth surfacing.
- **A stronger record for national phase.** A favorable IPRP Chapter II can streamline prosecution in several offices, which is a strategic reason to file the demand even without a timing benefit.

The rule the engine enforces is simple: national-phase timing comes from the office rule record; the demand generates its own separate deadline chain. Mapping the international-bureau transmittal triggers that feed both is covered in [How to Map PCT Rule 47 Deadlines to National Phase](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/how-to-map-pct-rule-47-deadlines-to-national-phase/).

## Frequently Asked Questions

<details>
<summary>Does filing a Chapter II demand extend the national phase deadline to 31 months?</summary>
<div class="details-body">
No, not since the 2002 amendment. For applications with an international filing date on or after 1 April 2002, Article 22 provides 30 months for Chapter I whether or not a demand was filed, so the demand no longer buys extra national-phase time. The 30-versus-31-month distinction is now a per-office matter of national law, such as the EPO's 31-month period under Rule 159(1) EPC.
</div>
</details>

<details>
<summary>When is the deadline to file a Chapter II demand?</summary>
<div class="details-body">
Under PCT Rule 54bis, the demand must be filed by the later of three months from the date of transmittal of the international search report and the written opinion, or 22 months from the priority date. Because it is the later of the two, a late search report pushes the deadline past the 22-month mark, so both branches must be computed and the maximum taken.
</div>
</details>

<details>
<summary>If I skip the demand, can I still enter national phase at 30 months?</summary>
<div class="details-body">
Yes. Chapter I national entry under Article 22 gives 30 months from priority for a modern application without any demand. The demand is elective; its main effect today is producing an examined International Preliminary Report on Patentability under Chapter II and opening Article 34 amendment rights, not changing the entry deadline.
</div>
</details>

<details>
<summary>Should a docketing engine branch its entry deadline on whether a demand was filed?</summary>
<div class="details-body">
Not for a modern application. Key the national-phase entry deadline off the designated office's version-pinned rule record, and treat the demand flag as metadata about which report exists. The only exception is a designated office that kept an Article 22 reservation preserving the old 20/30-month split, which should be flagged from the current WIPO reservations status rather than assumed.
</div>
</details>

## Related

- [PCT National Phase Entry Rules](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/) — the engine that resolves the per-office national-phase window.
- [USPTO vs EPO National Phase Entry Differences](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/uspto-vs-epo-national-phase-entry-differences/) — how the 30/31-month split plays out office by office.
- [How to Map PCT Rule 47 Deadlines to National Phase](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/how-to-map-pct-rule-47-deadlines-to-national-phase/) — separating international-bureau transmittal triggers from statutory entry windows.
- [PCT 30/31-Month Deadline Calculators](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/pct-3031-month-deadline-calculators/) — the calculators that emit the window the office rule record selects.

↑ Back to [PCT National Phase Entry Rules](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/)

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "Docket PCT Chapter I vs Chapter II national phase timing",
  "description": "Track the Chapter I Article 22 entry window, the Chapter II demand deadline under Rule 54bis, and the Article 39 entry window, accounting for the 2002 harmonization that decoupled the demand from national-phase timing.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Resolve the entry window from the office rule", "text": "Compute national-phase entry from the designated office's version-pinned rule record, which sets 30 months under Article 22 or Article 39 and 31 months for offices such as the EPO."},
    {"@type": "HowToStep", "position": 2, "name": "Compute the Rule 54bis demand deadline", "text": "If a Chapter II demand is contemplated, compute the later of three months from ISR and written opinion transmittal or 22 months from priority, and re-arm it when the ISR date arrives."},
    {"@type": "HowToStep", "position": 3, "name": "Decouple the demand from entry timing", "text": "For post-2002 applications, do not branch the national-phase deadline on the demand flag, except where a designated office kept an Article 22 reservation."},
    {"@type": "HowToStep", "position": 4, "name": "Track demand-derived deadlines separately", "text": "Docket the Rule 54bis demand deadline and any Article 34 amendment windows as their own deadline chain distinct from national entry."},
    {"@type": "HowToStep", "position": 5, "name": "Reconcile reservations against WIPO", "text": "Check the WIPO PCT Contracting States and reservations status before deploying, treating the 20/30-month legacy split as version-pinned input rather than a constant."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "Does filing a Chapter II demand extend the national phase deadline to 31 months?", "acceptedAnswer": {"@type": "Answer", "text": "No, not since the 2002 amendment. For applications filed internationally on or after 1 April 2002, Article 22 provides 30 months for Chapter I whether or not a demand was filed. The 30-versus-31-month distinction is now a per-office matter, such as the EPO's 31-month period under Rule 159(1) EPC."}},
    {"@type": "Question", "name": "When is the deadline to file a Chapter II demand?", "acceptedAnswer": {"@type": "Answer", "text": "Under PCT Rule 54bis, the demand must be filed by the later of three months from transmittal of the international search report and written opinion, or 22 months from the priority date. Because it is the later of the two, a late search report can push the deadline past 22 months."}},
    {"@type": "Question", "name": "If I skip the demand, can I still enter national phase at 30 months?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Chapter I entry under Article 22 gives 30 months from priority for a modern application without any demand. The demand is elective; its main effect today is producing an examined IPRP Chapter II and opening Article 34 amendment rights, not changing the entry deadline."}},
    {"@type": "Question", "name": "Should a docketing engine branch its entry deadline on whether a demand was filed?", "acceptedAnswer": {"@type": "Answer", "text": "Not for a modern application. Key the national-phase entry deadline off the office's version-pinned rule record and treat the demand flag as metadata. The only exception is a designated office that kept an Article 22 reservation preserving the old 20/30-month split."}}
  ]
}
</script>
