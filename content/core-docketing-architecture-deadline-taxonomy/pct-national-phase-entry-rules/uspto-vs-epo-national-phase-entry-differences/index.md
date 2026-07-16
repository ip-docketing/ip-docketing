---
title: "USPTO vs EPO National Phase Entry Differences"
description: A side-by-side comparison of US national-stage entry (30 months, 35 U.S.C. § 371, 37 CFR § 1.495) and EPO regional-phase entry (31 months, Rule 159 EPC) — deadline, base date, required acts, and consequences of missing each.
slug: uspto-vs-epo-national-phase-entry-differences
type: reference
breadcrumb: "USPTO vs EPO National Phase Entry Differences"
datePublished: 2026-07-16
dateModified: 2026-07-16
---

# USPTO vs EPO National Phase Entry Differences

Entering the US national stage and entering the European regional phase from the same PCT application are governed by different statutes, land on different deadlines (30 versus 31 months from priority), and demand different acts to be legally complete — so a docketing system cannot treat them as one rule with a swapped month count. This page contrasts the two head to head: the deadline, the date each period runs from, the acts that must be performed to perfect entry, and what happens when the window lapses.

Both routes descend from the same [PCT National Phase Entry Rules](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/) framework, but they diverge the moment the international phase ends. Getting the divergence wrong is not a cosmetic error: a US entry docketed at 31 months is a month late, and a European entry that omits the request for examination is incomplete even if the fee posts on time.

## The Core Divergence at a Glance

The US national stage is a filing under [35 U.S.C. § 371](https://uscode.house.gov/view.xhtml?req=granuleid:USC-prelim-title35-section371), with the requirements and time limit set by [37 CFR § 1.495](https://www.ecfr.gov/current/title-37/chapter-I/subchapter-A/part-1/subpart-C/section-1.495). European regional entry is governed by [Rule 159(1) EPC](https://www.epo.org/en/legal/epc/2020/r159.html), which fixes the acts an applicant must complete to enter the regional phase before the European Patent Office. The table below is the practitioner's cheat sheet.

| Dimension | USPTO (national stage) | EPO (regional phase) |
|---|---|---|
| **Statutory basis** | 35 U.S.C. § 371; 37 CFR § 1.495 | Rule 159(1) EPC; Art. 22/39 PCT |
| **Deadline** | 30 months from priority | 31 months from priority |
| **Base date** | Earliest priority date (or filing date if none) | Earliest priority date (or filing date if none) |
| **Core fee** | Basic national fee + search + examination fees | Filing fee + designation fee |
| **Translation** | English, if not filed in English | English, French, or German, if filed in another language |
| **Examination request** | Automatic — no separate request | Explicit request for examination + examination fee |
| **Other acts at entry** | Inventor's oath/declaration (deferrable) | Claims fees; any renewal fee already due |
| **If missed** | Abandonment; revival under 37 CFR § 1.137 | Deemed withdrawn (Rule 160(1)); further processing under Rule 135 |

**Operational Action:** Store the 30-month US window and the 31-month EP window as separate version-pinned rules keyed by office, never as one default with an offset — a shared "30-month" constant silently under-dockets every European family by a month.

## Base Date: Both Run From Priority

The one place the two systems agree is the anchor. Both periods run from the earliest priority date claimed in the international application; where the priority claim is invalid or absent, both fall back to the international filing date under PCT Article 8. That shared anchor is exactly why the deadlines can be computed by the same [National Phase Entry Date Logic](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/national-phase-entry-date-logic/) primitives — only the month count and the closure calendar differ.

The month arithmetic must be calendar-correct, not a fixed day offset. Thirty months from a 15 March priority is 15 September two-and-a-half years later, and an end-of-month priority must clamp rather than spill forward. Use `relativedelta`:

```python
from datetime import date
from dateutil.relativedelta import relativedelta

def entry_deadline(priority: date, months: int) -> date:
    """Priority date + N months with end-of-month clamping (Art. 22 / Art. 39).

    31 Aug 2023 + 30 months clamps to 28 Feb 2026, never spilling into March.
    """
    return priority + relativedelta(months=months)

# US national stage: 30 months. EPO regional phase: 31 months.
assert entry_deadline(date(2023, 3, 15), 30) == date(2025, 9, 15)   # USPTO
assert entry_deadline(date(2023, 3, 15), 31) == date(2025, 10, 15)  # EPO
```

Both offices also roll a deadline that lands on a closed day forward — the USPTO under [37 CFR § 1.7](https://www.ecfr.gov/current/title-37/chapter-I/subchapter-A/part-1/subpart-A/section-1.7) and the EPO under [Rule 134(1) EPC](https://www.epo.org/en/legal/epc/2020/r134.html) — but each rolls off *its own* closure calendar, so an identical priority date can yield deadlines that shift by different amounts.

## Required Acts: Where the Routes Truly Split

The deadline difference is only one month; the acts difference is where dockets go wrong. At the USPTO, examination begins automatically once the national stage is entered — there is no separate request to file. At the EPO, the applicant must affirmatively request examination and pay the examination fee as one of the Rule 159(1) acts, and forgetting it leaves the application incomplete even though the filing and designation fees posted on time.

<svg viewBox="0 0 860 430" role="img" aria-labelledby="npe2-title npe2-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="npe2-title">Side-by-side entry timelines for the USPTO national stage and the EPO regional phase</title>
  <desc id="npe2-desc">Two parallel timelines run from a shared priority date at month zero. The upper lane, USPTO national-stage entry under 35 U.S.C. 371, advances to a 30-month deadline card listing the basic national fee plus search and examination fees, an English translation if not filed in English, and the inventor's oath or declaration, cited to 37 CFR 1.495(b). The lower lane, EPO regional-phase entry under Rule 159(1) EPC, advances to a 31-month deadline card listing the filing plus designation fee, a translation into English French or German, an explicit request for examination with its fee, and any renewal fee already due, cited to Rule 159(1) EPC. An annotation between the lanes notes that the EPO window is one month longer than the USPTO window.</desc>
  <defs>
    <marker id="npe2-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <text x="60" y="28" font-size="10.5" font-weight="700" letter-spacing="0.05em" fill="currentColor" fill-opacity="0.6">TWO ROUTES, ONE PRIORITY DATE &#8212; ENTRY ACTS COMPARED</text>
  <!-- USPTO lane label -->
  <text x="60" y="66" font-size="11.5" font-weight="700" fill="var(--ink,#1f3a68)">USPTO &#183; national stage &#183; 35 U.S.C. &#167; 371</text>
  <!-- USPTO priority card -->
  <rect x="60" y="88" width="150" height="80" rx="12" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <circle cx="92" cy="118" r="13" fill="var(--ink,#1f3a68)"/>
  <text x="92" y="123" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">0</text>
  <text x="118" y="114" font-size="10" font-weight="700" fill="currentColor" fill-opacity="0.6">MONTH 0</text>
  <text x="118" y="133" font-size="12.5" font-weight="600" fill="currentColor">Priority</text>
  <text x="118" y="150" font-size="10" fill="currentColor" fill-opacity="0.72">base date</text>
  <!-- USPTO arrow -->
  <path d="M210 128L430 128" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8" marker-end="url(#npe2-arrow)"/>
  <text x="320" y="120" text-anchor="middle" font-size="9.5" font-weight="600" fill="currentColor" fill-opacity="0.8">0 &#8594; 30 months</text>
  <!-- USPTO deadline card -->
  <rect x="430" y="88" width="380" height="116" rx="12" fill="var(--paper,#fbfaf6)" stroke="var(--ink,#1f3a68)" stroke-opacity="0.7" stroke-width="1.8"/>
  <text x="450" y="112" font-size="12.5" font-weight="700" fill="var(--ink,#1f3a68)">30-MONTH ENTRY DEADLINE</text>
  <text x="450" y="132" font-size="10.5" fill="currentColor">Basic national fee + search + examination fees</text>
  <text x="450" y="150" font-size="10.5" fill="currentColor">English translation (if not filed in English)</text>
  <text x="450" y="168" font-size="10.5" fill="currentColor">Inventor's oath or declaration</text>
  <text x="450" y="192" font-size="9.5" fill="currentColor" fill-opacity="0.7">37 CFR &#167; 1.495(b)</text>
  <!-- gap annotation -->
  <text x="435" y="232" font-size="10" font-weight="600" fill="var(--plum,#6a3a72)">EPO allows one additional month (31 vs 30) &#8212; Rule 159(1) EPC</text>
  <!-- EPO lane label -->
  <text x="60" y="266" font-size="11.5" font-weight="700" fill="var(--teal,#2e6f7a)">EPO &#183; regional phase &#183; Rule 159(1) EPC</text>
  <!-- EPO priority card -->
  <rect x="60" y="288" width="150" height="80" rx="12" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <circle cx="92" cy="318" r="13" fill="var(--teal,#2e6f7a)"/>
  <text x="92" y="323" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">0</text>
  <text x="118" y="314" font-size="10" font-weight="700" fill="currentColor" fill-opacity="0.6">MONTH 0</text>
  <text x="118" y="333" font-size="12.5" font-weight="600" fill="currentColor">Priority</text>
  <text x="118" y="350" font-size="10" fill="currentColor" fill-opacity="0.72">base date</text>
  <!-- EPO arrow -->
  <path d="M210 328L430 328" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8" marker-end="url(#npe2-arrow)"/>
  <text x="320" y="320" text-anchor="middle" font-size="9.5" font-weight="600" fill="currentColor" fill-opacity="0.8">0 &#8594; 31 months</text>
  <!-- EPO deadline card -->
  <rect x="430" y="286" width="380" height="128" rx="12" fill="var(--paper,#fbfaf6)" stroke="var(--teal,#2e6f7a)" stroke-opacity="0.75" stroke-width="1.8"/>
  <text x="450" y="310" font-size="12.5" font-weight="700" fill="var(--teal,#2e6f7a)">31-MONTH ENTRY DEADLINE</text>
  <text x="450" y="330" font-size="10.5" fill="currentColor">Filing fee + designation fee</text>
  <text x="450" y="348" font-size="10.5" fill="currentColor">Translation into English, French, or German</text>
  <text x="450" y="366" font-size="10.5" fill="currentColor">Request for examination + examination fee</text>
  <text x="450" y="384" font-size="10.5" fill="currentColor">Any renewal fee already due; claims fees</text>
  <text x="450" y="404" font-size="9.5" fill="currentColor" fill-opacity="0.7">Rule 159(1)(a)&#8211;(g) EPC</text>
</svg>

The EPO list is longer because the request for examination, the claims fees for claims beyond the fifteenth, and any renewal fee that has already fallen due are all folded into the entry act. A docketing model that tracks only "entry fee paid" will report a European family as safe when it is in fact incomplete. Reconciling the computed entry against the register — as the [EPO Register Sync Architecture](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/epo-register-sync-architecture/) pipeline does — is what catches an entry that posted a fee but never requested examination.

## Modeling Both Offices in One Rule Set

Because the two routes share an anchor but differ in month count, closure calendar, and required-act checklist, the clean model is one rule record per office with an explicit act list. Keep it in version-pinned config, cited to source:

```yaml
# np_entry_offices.yaml
# Source: 37 CFR 1.495 (ecfr.gov) and Rule 159(1) EPC (epo.org/en/legal/epc/2020/r159.html)
rule_version: "2026.07.0"
offices:
  US:
    months: 30                # 30 months from priority (35 U.S.C. 371)
    closure_calendar: US
    acts: ["basic_national_fee", "search_fee", "examination_fee", "translation_en", "oath_declaration"]
    exam_request_automatic: true
  EP:
    months: 31                # 31 months from priority (Rule 159(1) EPC)
    closure_calendar: EPO
    acts: ["filing_fee", "designation_fee", "translation_en_fr_de", "request_examination", "renewal_if_due"]
    exam_request_automatic: false
```

A boundary validator then rejects an entry the moment a required act is missing, rather than trusting a single paid flag:

```python
from datetime import date
from zoneinfo import ZoneInfo
from pydantic import BaseModel, field_validator

class EntryFiling(BaseModel):
    office: str                       # "US" or "EP"
    completed_acts: set[str]          # acts actually performed at entry
    filed_at: date

    @field_validator("office")
    @classmethod
    def known_office(cls, v: str) -> str:
        if v not in {"US", "EP"}:
            raise ValueError(f"Unmapped office: {v!r}")
        return v

def entry_is_complete(filing: EntryFiling, rules: dict) -> tuple[bool, set[str]]:
    """True only when every statutory act for the office was performed."""
    required = set(rules["offices"][filing.office]["acts"])
    missing = required - filing.completed_acts
    return (not missing, missing)

# Timezone for the local cutoff is resolved per office, never assumed UTC.
_OFFICE_TZ = {"US": ZoneInfo("America/New_York"), "EP": ZoneInfo("Europe/Berlin")}
```

**Operational Action:** Docket the European request for examination as its own tracked act with its own reminder, distinct from the fee payment — the single most common incomplete-entry defect is a paid filing fee with no examination request on file.

## Consequences of Missing the Deadline

The failure modes are asymmetric. Miss the US 30-month deadline and the application goes abandoned; it can be revived under [37 CFR § 1.137](https://www.ecfr.gov/current/title-37/chapter-I/subchapter-A/part-1/subpart-B/section-1.137) on a showing that the entire delay was unintentional, with a petition and fee — a remedy examined in depth in [Recovering a Missed PCT National Phase Entry via USPTO Restoration Petition](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/recovering-missed-pct-national-phase-via-uspto-restoration-petition/). Miss the European 31-month deadline and the application is deemed withdrawn under [Rule 160(1) EPC](https://www.epo.org/en/legal/epc/2020/r160.html); the standard cure is further processing under [Rule 135 EPC](https://www.epo.org/en/legal/epc/2020/r135.html), a no-fault remedy on request plus fee, contrasted with the stricter re-establishment path in [EPO Further Processing vs Re-establishment of Rights](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/epo-register-sync-architecture/epo-further-processing-vs-reestablishment-of-rights/).

The docketing consequence is that the two systems need different escalation logic. A missed US entry raises an "unintentional-delay revival" flag; a missed EP entry raises a "further-processing window open" flag with its own short deadline. Encoding both as a generic "missed — escalate" event loses the information counsel needs to act.

## Frequently Asked Questions

<details>
<summary>Is European regional phase entry due at 30 or 31 months?</summary>
<div class="details-body">
Thirty-one months from the earliest priority date. Rule 159(1) EPC fixes the European regional-phase period at 31 months, one month longer than the 30-month US national-stage window under 37 CFR 1.495. Both run from the same priority anchor, so the effective dates differ by roughly a month for the same family.
</div>
</details>

<details>
<summary>Does the USPTO require a translation at national stage entry?</summary>
<div class="details-body">
Only if the international application was not filed in English. Under 37 CFR 1.495(c) an English translation of the international application is required for national-stage entry when the application was published in another language. The EPO parallel requires a translation into one of its official languages — English, French, or German — under Rule 159(1)(a) EPC.
</div>
</details>

<details>
<summary>Do I have to request examination separately when entering the European regional phase?</summary>
<div class="details-body">
Yes. Unlike the US national stage, where examination follows automatically, EPO regional entry requires an explicit request for examination and payment of the examination fee as one of the Rule 159(1) acts. A filing that pays the filing and designation fees but omits the examination request is incomplete, so docket the request as its own tracked act.
</div>
</details>

<details>
<summary>What happens if I miss the 31-month EPO deadline but the 30-month US deadline was met?</summary>
<div class="details-body">
The two families are handled independently. The European application is deemed withdrawn under Rule 160(1) EPC and can usually be revived by requesting further processing under Rule 135 EPC with the prescribed fee, while the US national stage, entered on time, is unaffected. This is why each office needs its own missed-deadline escalation path rather than one shared rule.
</div>
</details>

## Related

- [PCT National Phase Entry Rules](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/) — the deterministic engine that computes both windows from one priority anchor.
- [PCT Chapter I vs Chapter II National Phase Timing](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/pct-chapter-i-vs-chapter-ii-national-phase-timing/) — how the demand path affects the 30/31-month choice.
- [EPO Further Processing vs Re-establishment of Rights](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/epo-register-sync-architecture/epo-further-processing-vs-reestablishment-of-rights/) — the European remedy when regional entry is missed.
- [National Phase Entry Date Logic](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/national-phase-entry-date-logic/) — the shared date-arithmetic primitives both routes depend on.

↑ Back to [PCT National Phase Entry Rules](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/)

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "Docket USPTO national stage vs EPO regional phase entry",
  "description": "Model the two national/regional phase entry routes from one PCT application, accounting for the 30 vs 31 month deadline, the shared priority anchor, the divergent required acts, and the different missed-deadline remedies.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Anchor both to the priority date", "text": "Compute both deadlines from the earliest priority date, falling back to the international filing date under PCT Article 8, using calendar-month arithmetic with end-of-month clamping."},
    {"@type": "HowToStep", "position": 2, "name": "Apply the office-specific window", "text": "Add 30 months for the US national stage under 37 CFR 1.495 and 31 months for the EPO regional phase under Rule 159(1) EPC, each rolled off its own closure calendar."},
    {"@type": "HowToStep", "position": 3, "name": "Track the required acts per office", "text": "Docket the US basic national fee, translation, and oath, and separately docket the EPO filing and designation fees, translation, and the explicit request for examination plus its fee."},
    {"@type": "HowToStep", "position": 4, "name": "Validate entry completeness", "text": "Reject an entry as incomplete when any statutory act is missing, rather than trusting a single paid flag, and reconcile against the register."},
    {"@type": "HowToStep", "position": 5, "name": "Branch the missed-deadline logic", "text": "Raise an unintentional-delay revival flag for a missed US entry under 37 CFR 1.137 and a further-processing window flag for a missed EPO entry under Rule 135 EPC."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "Is European regional phase entry due at 30 or 31 months?", "acceptedAnswer": {"@type": "Answer", "text": "Thirty-one months from the earliest priority date. Rule 159(1) EPC fixes the European regional-phase period at 31 months, one month longer than the 30-month US national-stage window under 37 CFR 1.495. Both run from the same priority anchor."}},
    {"@type": "Question", "name": "Does the USPTO require a translation at national stage entry?", "acceptedAnswer": {"@type": "Answer", "text": "Only if the international application was not filed in English. Under 37 CFR 1.495(c) an English translation is required when the application was published in another language. The EPO parallel requires a translation into English, French, or German under Rule 159(1)(a) EPC."}},
    {"@type": "Question", "name": "Do I have to request examination separately when entering the European regional phase?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Unlike the US national stage where examination is automatic, EPO regional entry requires an explicit request for examination and the examination fee as one of the Rule 159(1) acts. A filing that omits the examination request is incomplete."}},
    {"@type": "Question", "name": "What happens if I miss the 31-month EPO deadline but the 30-month US deadline was met?", "acceptedAnswer": {"@type": "Answer", "text": "The families are handled independently. The European application is deemed withdrawn under Rule 160(1) EPC and can usually be revived via further processing under Rule 135 EPC with a fee, while the on-time US national stage is unaffected."}}
  ]
}
</script>
