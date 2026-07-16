---
title: "USPTO Patent Center vs EPO Register Status Codes"
description: "How prosecution and legal status is encoded in USPTO Patent Center/PEDS transaction codes versus the EPO Register and INPADOC ST.27 event categories, with a mapping table and a Python normalizer to one canonical status enum."
slug: uspto-patent-center-vs-epo-register-status-codes
type: reference
breadcrumb: "USPTO Patent Center vs EPO Register Status Codes"
datePublished: 2026-07-16
dateModified: 2026-07-16
---

# USPTO Patent Center vs EPO Register Status Codes

USPTO and EPO encode the same prosecution milestones in incompatible vocabularies: the USPTO exposes free-form transaction codes and numeric application-status codes through Patent Center and the Patent Examination Data System, while the EPO Register and INPADOC deliver WIPO ST.27 legal-status event categories. A docketing engine that reasons over both portfolios must collapse these two dialects into one canonical status enum, deterministically, before any deadline logic runs.

This page contrasts the two encodings field by field, gives a representative mapping table from office codes to a shared internal status, and provides a focused Python normalizer that fails closed on any unmapped code. It sits directly beneath [USPTO Data Schema Mapping](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/uspto-data-schema-mapping/), reuses the canonical-event discipline established there, and complements the field-level serialization differences documented in [USPTO PAIR vs Patent Center Data Structures](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/uspto-data-schema-mapping/uspto-pair-vs-patent-center-data-structures/).

## Why the two encodings do not line up

The mismatch is structural, not cosmetic. The USPTO models prosecution as a stream of *transactions* — every mailing, response, and internal action appends a short document code to the file wrapper, and a separate coarse *application status* summarizes where the case sits. The EPO, by contrast, publishes a *procedural status* in the European Patent Register and, for downstream consumers, a normalized *legal-status event* stream through INPADOC that follows the WIPO ST.27 categorization. One system is transaction-granular and US-specific; the other is event-categorical and designed for cross-office exchange.

Three consequences matter for docketing. First, cardinality differs: a single canonical status such as "under examination" corresponds to many USPTO transaction codes but to one ST.27 examination category. Second, the trigger semantics differ: a USPTO `MN/=.` transaction (mailing of a Notice of Allowance) opens a non-extendable issue-fee window under [35 U.S.C. § 151](https://www.ecfr.gov/current/title-37/chapter-I/subchapter-A/part-1/subpart-B/section-1.311), whereas the EPO's equivalent — a communication under [Rule 71(3) EPC](https://www.epo.org/en/legal/epc/2020/r71.html) that grant is intended — opens a four-month response window with entirely different consequences. Third, terminal states are asymmetric: a US case is "abandoned"; a European application is "deemed to be withdrawn." Treating these as the same string is safe only after both are mapped to one canonical `ABANDONED`.

**Operational Action:** Never let raw office status strings reach your deadline engine. Normalize at the ingestion boundary so downstream rule code sees only the canonical enum, and pin the mapping tables to a version so a code you have never seen becomes a reviewable alert rather than a silent default.

## USPTO: transaction codes, PEDS status, and Patent Center

Patent Center is the USPTO's current filing and file-wrapper interface, and the [Patent Examination Data System](https://ped.uspto.gov/) (PEDS) is the bulk, machine-readable channel that exposes the same records as structured JSON and XML. Two fields carry status. The transaction history is a list of dated document codes — `CTNF` (non-final rejection mailed), `CTFR` (final rejection mailed), `MN/=.` (Notice of Allowance mailed), `N271` (issue notification), and `ABN` (abandonment) are representative examples drawn from the file-wrapper vocabulary. Alongside the transactions, PEDS carries a coarse `appStatus` string and a numeric `appStatusCode`; for example code `30` is "Docketed New Case — Ready for Examination", `150` is "Patented Case", and `161` is "Abandoned — Failure to Respond to an Office Action".

The transaction stream is authoritative for *when* a deadline-bearing event occurred, because it carries the mailing date; the numeric status is a convenient summary but lags the transaction and should never be the sole trigger. A docketing feed therefore reads both, prefers the transaction date as the anchor, and uses the numeric code as a corroborating cross-check. Retrieve these through the sanctioned [USPTO Open Data Portal](https://developer.uspto.gov/) rather than scraping the Patent Center UI while the API is healthy.

## EPO Register, INPADOC, and WIPO ST.27 categories

The [European Patent Register](https://register.epo.org/) publishes a human-readable procedural status — phrases such as "Examination is in progress", "Communication under Rule 71(3) EPC" (intention to grant), "The patent has been granted", and "The application is deemed to be withdrawn". For automation, the durable representation is the legal-status event stream delivered through INPADOC and the EPO's Open Patent Services, which follows [WIPO Standard ST.27](https://www.wipo.int/standards/en/pdf/03-27-01.pdf), the recommendation for the exchange of patent legal-status data.

ST.27 assigns every legal-status event to a standardized *category* — filing, examination, grant, lapse, reinstatement, discontinuation, and so on — plus a more granular event code. The category is the level a cross-office docketing system should key on, because event codes vary by office while the categories are stable and internationally agreed. INPADOC then supplies the effective date and the affected contracting states. Critically, a lapse in one designated state does not lapse the whole grant, so the ST.27 lapse category must be resolved per state before it collapses to a canonical status — a nuance the [EPO Register Sync Architecture](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/epo-register-sync-architecture/) feed has to preserve.

**Operational Action:** Load the full ST.27 category table from the WIPO standard, not from a hand-typed subset, and record which INPADOC event code produced each canonical status so a restoration under [Rule 135 EPC](https://www.epo.org/en/legal/epc/2020/r135.html) or re-establishment under [Article 122 EPC](https://www.epo.org/en/legal/epc/2020/a122.html) can be reconstructed downstream.

## A canonical status mapping table

The table maps representative office signals to a shared internal status and states the docketing consequence each carries. It is deliberately many-to-one on the USPTO side and category-keyed on the EPO side.

| Canonical status | USPTO Patent Center / PEDS signal | EPO Register / INPADOC (ST.27) | Docketing implication |
|---|---|---|---|
| `FILED` | `appStatusCode` 19/20, pre-exam processing | ST.27 filing category | Start priority and PCT clocks; no response window yet |
| `UNDER_EXAMINATION` | `CTNF` / `CTFR`; `appStatusCode` 41 | ST.27 examination; Register "Art. 94(3) communication" | Opens a response window ([37 CFR § 1.136](https://www.ecfr.gov/current/title-37/chapter-I/subchapter-A/part-1/subpart-B/section-1.136) / Rule 132 or Art. 94(3)) |
| `ALLOWED` | `MN/=.` Notice of Allowance mailed | Register "Rule 71(3) intention to grant" | US: non-extendable issue-fee window; EPO: 4-month Rule 71(3) window |
| `GRANTED` | `N271`; `appStatusCode` 150 "Patented Case" | ST.27 grant; Register "the patent has been granted" | Switch case to the maintenance-fee / annuity track |
| `ABANDONED` | `ABN`; `appStatusCode` 161 | Register "deemed to be withdrawn" (Art. 94(4)) | Open the revival / further-processing window |
| `LAPSED` | Maintenance fee unpaid ([37 CFR § 1.362](https://www.ecfr.gov/current/title-37/chapter-I/subchapter-A/part-1/subpart-B/section-1.362)) | ST.27 lapse; INPADOC lapse in a contracting state | Start the grace-period / restoration clock, per state |
| `RESTORED` | Petition to revive granted ([37 CFR § 1.137](https://www.ecfr.gov/current/title-37/chapter-I/subchapter-A/part-1/subpart-B/section-1.137)) | ST.27 reinstatement; Rule 135 / Art. 122 relief | Reopen the previously closed deadlines |

The `ALLOWED` row is the sharpest divergence: the same canonical state carries a non-extendable US issue-fee period but an extendable European response period, so the canonical status is only a routing key — the actual arithmetic still branches on `office`. Reconcile the cross-office national-phase timing separately in [USPTO vs EPO National Phase Entry Differences](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/uspto-vs-epo-national-phase-entry-differences/).

## Mapping office codes to a canonical enum

The normalizer keeps two lookup tables — one per office — and a single entry point that fails closed. An unmapped code raises rather than defaulting to a benign status, because a silently swallowed grant or lapse is a missed-deadline vector. Validation at the boundary uses Pydantic so a malformed record never reaches the deadline engine.

```python
from datetime import date
from enum import Enum
from typing import Literal
from pydantic import BaseModel, Field

class CanonicalStatus(str, Enum):
    FILED = "FILED"
    UNDER_EXAMINATION = "UNDER_EXAMINATION"
    ALLOWED = "ALLOWED"
    GRANTED = "GRANTED"
    ABANDONED = "ABANDONED"
    LAPSED = "LAPSED"
    RESTORED = "RESTORED"

# USPTO: file-wrapper transaction codes AND numeric PEDS app-status codes
# both collapse to the same canonical status. Source: USPTO Open Data Portal
# (https://developer.uspto.gov/) and PEDS (https://ped.uspto.gov/).
USPTO_MAP: dict[str, CanonicalStatus] = {
    "CTNF": CanonicalStatus.UNDER_EXAMINATION,  # non-final rejection mailed
    "CTFR": CanonicalStatus.UNDER_EXAMINATION,  # final rejection mailed
    "MN/=.": CanonicalStatus.ALLOWED,           # Notice of Allowance mailed
    "N271": CanonicalStatus.GRANTED,            # issue notification
    "ABN": CanonicalStatus.ABANDONED,           # abandonment
    "30": CanonicalStatus.FILED,                # docketed, ready for exam
    "41": CanonicalStatus.UNDER_EXAMINATION,    # non-final action mailed
    "150": CanonicalStatus.GRANTED,             # patented case
    "161": CanonicalStatus.ABANDONED,           # failure to respond
}

# EPO: keyed on the WIPO ST.27 event category as delivered via INPADOC / OPS.
# Load the authoritative category set from WIPO ST.27, Annex I
# (https://www.wipo.int/standards/en/pdf/03-27-01.pdf); this is a subset.
EPO_ST27_MAP: dict[str, CanonicalStatus] = {
    "FILING": CanonicalStatus.FILED,
    "EXAMINATION": CanonicalStatus.UNDER_EXAMINATION,
    "INTENTION_TO_GRANT": CanonicalStatus.ALLOWED,   # Rule 71(3) EPC
    "GRANT": CanonicalStatus.GRANTED,
    "DISCONTINUATION": CanonicalStatus.ABANDONED,    # deemed withdrawn / refused
    "LAPSE": CanonicalStatus.LAPSED,
    "REINSTATEMENT": CanonicalStatus.RESTORED,       # Rule 135 / Art. 122
}

_TABLES: dict[str, dict[str, CanonicalStatus]] = {
    "USPTO": USPTO_MAP,
    "EPO": EPO_ST27_MAP,
}

def to_canonical(office: Literal["USPTO", "EPO"], raw_code: str) -> CanonicalStatus:
    """Map an office status/event code to the canonical enum, failing closed.

    A code the pinned table does not recognize raises — an unmapped grant or
    lapse must surface for human confirmation, never default silently.
    """
    table = _TABLES.get(office)
    if table is None:
        raise ValueError(f"Unknown office: {office!r}")
    canonical = table.get(raw_code.strip())
    if canonical is None:
        raise ValueError(
            f"Unmapped {office} status code {raw_code!r} — verify against source taxonomy"
        )
    return canonical

class NormalizedStatusEvent(BaseModel):
    """The single shape both offices are reduced to before docketing."""
    office: Literal["USPTO", "EPO"]
    raw_code: str = Field(min_length=1, max_length=16)
    canonical: CanonicalStatus
    effective_date: date
    jurisdiction: str  # ISO office code; ST.27 lapses resolve per contracting state

    @classmethod
    def from_raw(cls, office: Literal["USPTO", "EPO"], raw_code: str,
                 effective_date: date, jurisdiction: str) -> "NormalizedStatusEvent":
        return cls(
            office=office,
            raw_code=raw_code,
            canonical=to_canonical(office, raw_code),
            effective_date=effective_date,
            jurisdiction=jurisdiction,
        )

# Verify: both dialects reach one status.
# to_canonical("USPTO", "MN/=.") is CanonicalStatus.ALLOWED
# to_canonical("EPO", "INTENTION_TO_GRANT") is CanonicalStatus.ALLOWED
```

<svg viewBox="0 0 880 560" role="img" aria-labelledby="statusmap-title statusmap-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="statusmap-title">Two-column mapping from USPTO and EPO status codes to one canonical status enum</title>
  <desc id="statusmap-desc">A three-column diagram. The left column lists representative USPTO Patent Center and PEDS signals; the right column lists the matching EPO Register and INPADOC ST.27 event categories; the centre column holds the canonical status enum. Each left-hand USPTO signal and its right-hand EPO counterpart both point inward with arrows that terminate on the same central canonical box, showing that two incompatible office vocabularies collapse to one shared status. Rows, top to bottom, pair: appStatusCode 19/20 pre-exam and the ST.27 filing category to FILED; CTNF/CTFR and the ST.27 examination category to UNDER_EXAMINATION; MN/=. Notice of Allowance and the Rule 71(3) intention-to-grant status to ALLOWED; N271 with appStatusCode 150 and the ST.27 grant category to GRANTED; ABN with appStatusCode 161 and the deemed-withdrawn status to ABANDONED; and an unpaid maintenance fee with the ST.27 lapse category to LAPSED.</desc>
  <defs>
    <marker id="sm-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <text x="135" y="44" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="0.04em" fill="currentColor" fill-opacity="0.62">USPTO PATENT CENTER / PEDS</text>
  <text x="440" y="44" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="0.04em" fill="currentColor" fill-opacity="0.62">CANONICAL STATUS ENUM</text>
  <text x="745" y="44" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="0.04em" fill="currentColor" fill-opacity="0.62">EPO REGISTER / INPADOC (ST.27)</text>
  <!-- Row 0: FILED -->
  <rect x="30" y="70" width="210" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <text x="135" y="93" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">appStatusCode 19/20</text>
  <text x="135" y="110" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">pre-exam processing</text>
  <rect x="350" y="70" width="180" height="56" rx="10" fill="var(--teal,#2e6f7a)" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.4"/>
  <text x="440" y="103" text-anchor="middle" font-size="13" font-weight="700" fill="var(--paper,#fbfaf6)">FILED</text>
  <rect x="640" y="70" width="210" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <text x="745" y="93" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">ST.27 filing category</text>
  <text x="745" y="110" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">application filed</text>
  <path d="M240 98L350 98" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#sm-arrow)"/>
  <path d="M640 98L530 98" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#sm-arrow)"/>
  <!-- Row 1: UNDER_EXAMINATION -->
  <rect x="30" y="144" width="210" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <text x="135" y="167" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">CTNF / CTFR · appStatus 41</text>
  <text x="135" y="184" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">Office action mailed</text>
  <rect x="350" y="144" width="180" height="56" rx="10" fill="var(--teal,#2e6f7a)" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.4"/>
  <text x="440" y="172" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">UNDER_</text>
  <text x="440" y="188" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">EXAMINATION</text>
  <rect x="640" y="144" width="210" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <text x="745" y="167" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">ST.27 examination</text>
  <text x="745" y="184" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">Art. 94(3) communication</text>
  <path d="M240 172L350 172" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#sm-arrow)"/>
  <path d="M640 172L530 172" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#sm-arrow)"/>
  <!-- Row 2: ALLOWED -->
  <rect x="30" y="218" width="210" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <text x="135" y="241" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">MN/=.</text>
  <text x="135" y="258" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">Notice of Allowance mailed</text>
  <rect x="350" y="218" width="180" height="56" rx="10" fill="var(--teal,#2e6f7a)" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.4"/>
  <text x="440" y="251" text-anchor="middle" font-size="13" font-weight="700" fill="var(--paper,#fbfaf6)">ALLOWED</text>
  <rect x="640" y="218" width="210" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <text x="745" y="241" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">Rule 71(3) EPC</text>
  <text x="745" y="258" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">intention to grant</text>
  <path d="M240 246L350 246" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#sm-arrow)"/>
  <path d="M640 246L530 246" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#sm-arrow)"/>
  <!-- Row 3: GRANTED -->
  <rect x="30" y="292" width="210" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <text x="135" y="315" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">N271 · appStatus 150</text>
  <text x="135" y="332" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">patented case</text>
  <rect x="350" y="292" width="180" height="56" rx="10" fill="var(--teal,#2e6f7a)" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.4"/>
  <text x="440" y="325" text-anchor="middle" font-size="13" font-weight="700" fill="var(--paper,#fbfaf6)">GRANTED</text>
  <rect x="640" y="292" width="210" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <text x="745" y="315" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">ST.27 grant category</text>
  <text x="745" y="332" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">the patent has been granted</text>
  <path d="M240 320L350 320" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#sm-arrow)"/>
  <path d="M640 320L530 320" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#sm-arrow)"/>
  <!-- Row 4: ABANDONED -->
  <rect x="30" y="366" width="210" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <text x="135" y="389" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">ABN · appStatus 161</text>
  <text x="135" y="406" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">failure to respond</text>
  <rect x="350" y="366" width="180" height="56" rx="10" fill="var(--teal,#2e6f7a)" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.4"/>
  <text x="440" y="399" text-anchor="middle" font-size="13" font-weight="700" fill="var(--paper,#fbfaf6)">ABANDONED</text>
  <rect x="640" y="366" width="210" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <text x="745" y="389" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">deemed to be withdrawn</text>
  <text x="745" y="406" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">Art. 94(4) EPC</text>
  <path d="M240 394L350 394" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#sm-arrow)"/>
  <path d="M640 394L530 394" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#sm-arrow)"/>
  <!-- Row 5: LAPSED -->
  <rect x="30" y="440" width="210" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <text x="135" y="463" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">maintenance fee unpaid</text>
  <text x="135" y="480" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">37 CFR 1.362</text>
  <rect x="350" y="440" width="180" height="56" rx="10" fill="var(--teal,#2e6f7a)" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.4"/>
  <text x="440" y="473" text-anchor="middle" font-size="13" font-weight="700" fill="var(--paper,#fbfaf6)">LAPSED</text>
  <rect x="640" y="440" width="210" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.4"/>
  <text x="745" y="463" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">ST.27 lapse category</text>
  <text x="745" y="480" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">lapse in a contracting state</text>
  <path d="M240 468L350 468" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#sm-arrow)"/>
  <path d="M640 468L530 468" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#sm-arrow)"/>
  <line x1="30" y1="520" x2="850" y2="520" stroke="currentColor" stroke-opacity="0.25" stroke-width="1"/>
  <text x="440" y="540" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.66">Two office vocabularies converge on one canonical status — office still branches the arithmetic (e.g. ALLOWED).</text>
</svg>

## Deadline implications once the status is canonical

Canonicalization routes a case to the right rule set, but the arithmetic still depends on the originating office. An `ALLOWED` US case starts a non-extendable three-month issue-fee window; an `ALLOWED` European case starts the four-month period to reply to the Rule 71(3) communication, which is extendable by further processing. An `ABANDONED` US case can be revived on a petition showing the delay was unintentional under 37 CFR § 1.137; a `DISCONTINUATION`-derived European case reopens through further processing under Rule 135 EPC or re-establishment under Article 122 EPC, and the contrast between those two European remedies is worked through in [EPO Further Processing vs Re-establishment of Rights](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/epo-register-sync-architecture/epo-further-processing-vs-reestablishment-of-rights/). Feeding these normalized events into the shared [Automated Deadline Calculation & Rule Engines](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/) keeps the office-specific branch in one place.

**Operational Action:** Keep the canonical enum small and status-oriented, and push office-specific arithmetic into the rule engine keyed on `(canonical, office)`. Expanding the enum to encode office nuances re-couples the two dialects you just separated.

## Known pitfalls

- **Numeric status lag.** The PEDS `appStatusCode` can trail the transaction that actually opened the deadline. Anchor on the dated transaction and treat the numeric status as corroboration, not the trigger.
- **Per-state EPO lapse.** An INPADOC lapse event names specific contracting states; collapsing it to a single `LAPSED` for the whole family drops still-live national rights. Resolve the affected states before you set status.
- **Unmapped codes.** Both offices add and rename codes. A default-to-benign branch converts a new grant or lapse code into silence — the exact failure the [USPTO Data Schema Mapping](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/uspto-data-schema-mapping/) layer refuses. Raise, alert, and route to review instead.
- **Register text drift.** The EPO Register's human-readable phrases are localized and can be reworded; key on the ST.27 event delivered by INPADOC, never on a scraped Register string.

## Frequently Asked Questions

<details>
<summary>Is a USPTO numeric application-status code enough to drive docketing on its own?</summary>
<div class="details-body">
No. The numeric <code>appStatusCode</code> is a coarse summary that can lag the file-wrapper transaction which actually opened a deadline. Anchor the docket on the dated transaction code (for example <code>CTNF</code> or <code>MN/=.</code>) and use the numeric status only as a corroborating cross-check, because the transaction carries the mailing date the statutory window runs from.
</div>
</details>

<details>
<summary>What is WIPO ST.27 and why key EPO status on it rather than the Register text?</summary>
<div class="details-body">
WIPO ST.27 is the international recommendation for exchanging patent legal-status data. It assigns each event to a stable, agreed category — filing, examination, grant, lapse, reinstatement — that INPADOC and the EPO's Open Patent Services deliver programmatically. The European Patent Register's human-readable phrases are localized and can be reworded, so keying on the ST.27 event category is far more durable than parsing Register text.
</div>
</details>

<details>
<summary>Does mapping USPTO and EPO to one canonical status make their deadlines identical?</summary>
<div class="details-body">
No. The canonical status is only a routing key. An <code>ALLOWED</code> US case opens a non-extendable issue-fee window, while an <code>ALLOWED</code> European case opens the extendable four-month Rule 71(3) response period. The arithmetic still branches on the originating office; the enum just ensures both portfolios enter the correct rule set.
</div>
</details>

<details>
<summary>How should the mapper behave when it meets a status code it has never seen?</summary>
<div class="details-body">
Fail closed. An unmapped code usually means the office changed its taxonomy and the pinned table lags it. The normalizer raises rather than defaulting to a benign status, the record is routed to review, and an alert fires — so a new grant or lapse code is never silently dropped and converted into a missed deadline.
</div>
</details>

## Related

- [USPTO Data Schema Mapping](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/uspto-data-schema-mapping/) — the parent normalization layer this status mapping plugs into.
- [USPTO PAIR vs Patent Center Data Structures](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/uspto-data-schema-mapping/uspto-pair-vs-patent-center-data-structures/) — the field-level serialization differences behind the same records.
- [EPO Register Sync Architecture](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/epo-register-sync-architecture/) — the feed that supplies ST.27 events and per-state lapse data.
- [EPO Further Processing vs Re-establishment of Rights](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/epo-register-sync-architecture/epo-further-processing-vs-reestablishment-of-rights/) — the two European remedies a `RESTORED` status can resolve to.
- [Automated Deadline Calculation & Rule Engines](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/) — the engine that consumes the normalized status events.

↑ Back to [USPTO Data Schema Mapping](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/uspto-data-schema-mapping/)

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "Map USPTO Patent Center and EPO Register status codes to a canonical status",
  "description": "Normalize USPTO transaction and PEDS status codes and EPO Register/INPADOC ST.27 event categories into one canonical status enum for cross-office docketing.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Read both USPTO status fields", "text": "Pull the dated file-wrapper transaction code and the numeric PEDS appStatusCode via the USPTO Open Data Portal, and anchor the docket on the transaction date rather than the lagging numeric status."},
    {"@type": "HowToStep", "position": 2, "name": "Read EPO status as ST.27 events", "text": "Consume the INPADOC legal-status event stream that follows WIPO ST.27 categories rather than scraping the localized Register text, and preserve the affected contracting states for lapse events."},
    {"@type": "HowToStep", "position": 3, "name": "Map each dialect to a canonical enum", "text": "Keep one lookup table per office that collapses many office codes to a small canonical status enum, and fail closed by raising on any unmapped code."},
    {"@type": "HowToStep", "position": 4, "name": "Branch the arithmetic on office", "text": "Use the canonical status only as a routing key and compute the actual deadline in the rule engine keyed on the pair of canonical status and originating office, since an ALLOWED US and EPO case carry different windows."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "Is a USPTO numeric application-status code enough to drive docketing on its own?", "acceptedAnswer": {"@type": "Answer", "text": "No. The numeric appStatusCode is a coarse summary that can lag the file-wrapper transaction that opened a deadline. Anchor the docket on the dated transaction code and use the numeric status only as a corroborating cross-check, because the transaction carries the mailing date the statutory window runs from."}},
    {"@type": "Question", "name": "What is WIPO ST.27 and why key EPO status on it rather than the Register text?", "acceptedAnswer": {"@type": "Answer", "text": "WIPO ST.27 is the international recommendation for exchanging patent legal-status data. It assigns each event to a stable category such as filing, examination, grant, lapse, or reinstatement that INPADOC and OPS deliver programmatically, whereas the European Register's human-readable phrases are localized and can be reworded, so ST.27 is more durable."}},
    {"@type": "Question", "name": "Does mapping USPTO and EPO to one canonical status make their deadlines identical?", "acceptedAnswer": {"@type": "Answer", "text": "No. The canonical status is only a routing key. An ALLOWED US case opens a non-extendable issue-fee window while an ALLOWED European case opens the extendable four-month Rule 71(3) period. The arithmetic still branches on the originating office; the enum just ensures both portfolios enter the correct rule set."}},
    {"@type": "Question", "name": "How should the mapper behave when it meets a status code it has never seen?", "acceptedAnswer": {"@type": "Answer", "text": "Fail closed. An unmapped code usually means the office changed its taxonomy and the pinned table lags it. The normalizer raises rather than defaulting to a benign status, the record is routed to review, and an alert fires, so a new grant or lapse code is never silently dropped into a missed deadline."}}
  ]
}
</script>
