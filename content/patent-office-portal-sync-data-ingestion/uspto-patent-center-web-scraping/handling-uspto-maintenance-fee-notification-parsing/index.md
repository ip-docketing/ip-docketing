---
title: Handling USPTO Maintenance Fee Notification Parsing
description: How to parse USPTO maintenance-fee notifications into deterministic 3.5/7.5/11.5-year due dates and grace windows — statutory citations, a strict Pydantic model, and the compliance traps that expire patents.
slug: handling-uspto-maintenance-fee-notification-parsing
type: reference
breadcrumb: USPTO Maintenance Fee Notification Parsing
datePublished: 2025-11-10
dateModified: 2026-07-02
---

# Handling USPTO Maintenance Fee Notification Parsing

USPTO maintenance-fee notification parsing is the extraction of a granted utility patent's issue date and fee-window identifier from Patent Center fee tabs, bulk data records, or reminder PDFs, and the deterministic computation of the surcharge-free due date, the grace-period boundary, and the abandonment trigger that follow from it. A single mis-parsed date silently expires a patent.

## Statutory & Technical Specification

Maintenance fees on U.S. utility patents are governed by [35 U.S.C. § 41(b)](https://www.uspto.gov/web/offices/pac/mpep/consolidated_laws.pdf), which fixes three payment obligations after grant, and by [37 CFR § 1.362](https://www.ecfr.gov/current/title-37/chapter-I/subchapter-A/part-1/subpart-B/subject-group-ECFR8b2b1e1c7a2c8b1/section-1.362), which fixes their timing. The window for each fee **opens** at 3, 7, and 11 years after grant and closes — surcharge-free — at 3.5, 7.5, and 11.5 years (§ 1.362(d)). A patentee who misses that anniversary may still pay during a **6-month grace period** with the surcharge under [37 CFR § 1.20(h)](https://www.ecfr.gov/current/title-37/chapter-I/subchapter-A/part-1/subpart-A/section-1.20) (§ 1.362(e)). If the fee is not paid by the end of the grace period, the patent **expires** at 4, 8, or 12 years (§ 1.362(g)); recovery then requires a delayed-payment petition under [37 CFR § 1.378](https://www.ecfr.gov/current/title-37/chapter-I/subchapter-A/part-1/subpart-B/section-1.378).

The single most consequential fact for a parser is negative: **the Office does not mail advance notices that a maintenance fee is due.** Section 1.362(d) states this explicitly, and MPEP 2575 reiterates it — the only notification the USPTO issues is a *Maintenance Fee Reminder* sent during the grace period, after the surcharge-free window has already lapsed. A docketing system therefore cannot treat an inbound USPTO notification as its trigger. It must self-compute every due date from the issue date and reconcile against whatever notifications do arrive, exactly as the [Patent Office Portal Sync & Data Ingestion](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/) layer treats every base date it acquires.

The notifications you *will* parse arrive in structurally divergent formats: the Patent Center fee tab (client-rendered HTML), the *Patent Maintenance Fees Events* bulk data file, the fee-payment receipt, and grace-period reminder PDFs. Each carries the same four load-bearing entities — patent number, issue/grant date, fee-window identifier, and (where present) entity status — and none of them is authoritative for the deadline. The controlling due date is whatever the statute produces from the grant date; the notification is corroboration, not the source of truth.

<svg viewBox="0 0 980 452" role="img" aria-labelledby="mfee-title mfee-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="mfee-title">USPTO maintenance-fee timeline: windows, grace periods, and expiration</title>
  <desc id="mfee-desc">Two linked views computed from a granted utility patent's issue date. The upper strip spans the full 12 years after grant and marks three independent fee obligations: the first fee due at 3.5 years, the second at 7.5 years, and the third at 11.5 years, with the payment year 4, 8, or 12 following each. The lower view is the anatomy of a single window: the grant date is the only anchor; the window opens at N years (3, 7, or 11), stays surcharge-free until it is due at N.5 years (3.5, 7.5, or 11.5) per 37 CFR § 1.362(d), then enters a 6-month grace period during which the fee may still be paid with a surcharge under § 1.362(e), and finally the patent expires at N+1 years (4, 8, or 12) under § 1.362(g). The only notice the USPTO mails — the Maintenance Fee Reminder — arrives inside the grace period, after the surcharge-free window has already closed, so due dates must be self-computed from the grant date.</desc>
  <defs>
    <marker id="mfee-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <text x="30" y="26" font-size="10.5" font-weight="700" letter-spacing="0.06em" fill="currentColor" fill-opacity="0.6">FULL 12-YEAR OBLIGATION &#8212; THREE WINDOWS, EACH SELF-COMPUTED FROM THE GRANT DATE</text>
  <!-- ===== Section A: full-life strip ===== -->
  <!-- axis -->
  <line x1="60" y1="110" x2="920" y2="110" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.5"/>
  <!-- grant node -->
  <circle cx="60" cy="110" r="6" fill="var(--teal,#2e6f7a)"/>
  <text x="60" y="138" text-anchor="middle" font-size="10.5" font-weight="600" fill="currentColor">Grant</text>
  <!-- window bands (surcharge-free teal + grace plum) -->
  <g>
    <!-- W1: open 3 / due 3.5 / expire 4 -->
    <rect x="275" y="98" width="36" height="24" fill="var(--teal,#2e6f7a)" fill-opacity="0.30"/>
    <rect x="311" y="98" width="36" height="24" fill="var(--plum,#6a3a72)" fill-opacity="0.30"/>
    <text x="311" y="72" text-anchor="middle" font-size="11.5" font-weight="600" fill="currentColor">1st fee</text>
    <text x="311" y="88" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">due 3.5 yr</text>
    <!-- W2: open 7 / due 7.5 / expire 8 -->
    <rect x="562" y="98" width="36" height="24" fill="var(--teal,#2e6f7a)" fill-opacity="0.30"/>
    <rect x="598" y="98" width="36" height="24" fill="var(--plum,#6a3a72)" fill-opacity="0.30"/>
    <text x="598" y="72" text-anchor="middle" font-size="11.5" font-weight="600" fill="currentColor">2nd fee</text>
    <text x="598" y="88" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">due 7.5 yr</text>
    <!-- W3: open 11 / due 11.5 / expire 12 -->
    <rect x="848" y="98" width="36" height="24" fill="var(--teal,#2e6f7a)" fill-opacity="0.30"/>
    <rect x="884" y="98" width="36" height="24" fill="var(--plum,#6a3a72)" fill-opacity="0.30"/>
    <text x="884" y="72" text-anchor="middle" font-size="11.5" font-weight="600" fill="currentColor">3rd fee</text>
    <text x="884" y="88" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">due 11.5 yr</text>
  </g>
  <!-- year ticks -->
  <g font-size="9.5" fill="currentColor" fill-opacity="0.6" text-anchor="middle">
    <text x="347" y="138">4 yr</text>
    <text x="634" y="138">8 yr</text>
    <text x="920" y="138">12 yr</text>
  </g>
  <line x1="30" y1="166" x2="950" y2="166" stroke="currentColor" stroke-opacity="0.18" stroke-width="1"/>
  <!-- ===== Section B: anatomy of one window ===== -->
  <text x="30" y="196" font-size="10.5" font-weight="700" letter-spacing="0.06em" fill="currentColor" fill-opacity="0.6">ANATOMY OF ONE WINDOW &#8212; N = 3 / 7 / 11</text>
  <!-- grant anchor -->
  <rect x="30" y="288" width="112" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <rect x="30" y="288" width="6" height="56" rx="3" fill="var(--teal,#2e6f7a)"/>
  <text x="90" y="312" text-anchor="middle" font-size="12" font-weight="600" fill="currentColor">Grant date</text>
  <text x="90" y="330" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">the only anchor</text>
  <path d="M142 316L192 316" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8" marker-end="url(#mfee-arrow)"/>
  <!-- bands -->
  <rect x="200" y="290" width="320" height="52" fill="var(--teal,#2e6f7a)" fill-opacity="0.15"/>
  <rect x="200" y="290" width="5" height="52" fill="var(--teal,#2e6f7a)"/>
  <text x="360" y="312" text-anchor="middle" font-size="12.5" font-weight="600" fill="currentColor">Surcharge-free window</text>
  <text x="360" y="330" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">§ 1.362(d) &#8212; 6 months</text>
  <rect x="520" y="290" width="320" height="52" fill="var(--plum,#6a3a72)" fill-opacity="0.15"/>
  <rect x="520" y="290" width="5" height="52" fill="var(--plum,#6a3a72)"/>
  <text x="680" y="312" text-anchor="middle" font-size="12.5" font-weight="600" fill="currentColor">Grace period + surcharge</text>
  <text x="680" y="330" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">§ 1.362(e) &#8212; 6 months</text>
  <!-- marker guide lines -->
  <g stroke="currentColor" stroke-opacity="0.45" stroke-width="1.4" stroke-dasharray="3 3">
    <line x1="200" y1="252" x2="200" y2="356"/>
    <line x1="520" y1="252" x2="520" y2="356"/>
    <line x1="840" y1="252" x2="840" y2="356"/>
  </g>
  <!-- top marker labels -->
  <g text-anchor="middle" font-weight="700" font-size="10" letter-spacing="0.04em">
    <text x="200" y="246" fill="currentColor" fill-opacity="0.8">OPENS</text>
    <text x="520" y="246" fill="var(--teal,#2e6f7a)">DUE &#8212; NO SURCHARGE</text>
    <text x="840" y="246" fill="var(--plum,#6a3a72)">EXPIRES</text>
  </g>
  <!-- bottom year callouts -->
  <g text-anchor="middle" font-size="10" fill="currentColor">
    <text x="200" y="372" fill-opacity="0.72">N yr &#183; 3 / 7 / 11</text>
    <text x="520" y="372" font-weight="600">N.5 yr &#183; 3.5 / 7.5 / 11.5</text>
    <text x="840" y="372" font-weight="600">N+1 yr &#183; 4 / 8 / 12</text>
  </g>
  <!-- reminder callout -->
  <rect x="452" y="396" width="456" height="44" rx="10" fill="var(--paper,#fbfaf6)" stroke="var(--plum,#6a3a72)" stroke-opacity="0.7" stroke-width="1.5"/>
  <text x="680" y="415" text-anchor="middle" font-size="10.5" font-weight="600" fill="currentColor">Only USPTO notice: the Maintenance Fee Reminder is mailed HERE &#8212;</text>
  <text x="680" y="431" text-anchor="middle" font-size="10.5" fill="currentColor" fill-opacity="0.82">inside the grace period, after the surcharge-free window has closed.</text>
  <path d="M680 396L680 344" fill="none" stroke="var(--plum,#6a3a72)" stroke-opacity="0.7" stroke-width="1.6" marker-end="url(#mfee-arrow)"/>
</svg>

## Minimal Reproducible Implementation

Raw notification fields never touch date arithmetic directly. Coerce them through a strict Pydantic v2 model that rejects malformed payloads, normalizes the Eastern-time grant date to UTC, and derives every downstream date from the issue date alone. This mirrors the validation discipline in the parent [USPTO Patent Center Web Scraping](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/uspto-patent-center-web-scraping/) fallback: extract, validate, then compute — never repair.

```python
from __future__ import annotations

import re
from datetime import datetime, timezone
from typing import Optional
from zoneinfo import ZoneInfo

from dateutil.relativedelta import relativedelta
from pydantic import BaseModel, Field, field_validator, model_validator

MAINTENANCE_WINDOWS: tuple[float, ...] = (3.5, 7.5, 11.5)  # 35 U.S.C. § 41(b)
EASTERN = ZoneInfo("America/New_York")


class MaintenanceFeeNotice(BaseModel):
    """One USPTO maintenance-fee obligation, reconstructed from a Patent
    Center fee tab, a bulk data record, or a parsed reminder PDF."""

    patent_number: str
    issue_date: datetime            # grant date — the ONLY window anchor (37 CFR § 1.362(a))
    fee_window: float               # 3.5, 7.5, or 11.5
    entity_status: str = "undiscounted"          # undiscounted | small | micro
    disclaimed_expiration: Optional[datetime] = None  # from a terminal disclaimer, if any
    raw_source_hash: str            # sha256 of the untouched source artifact
    parsed_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    # Derived fields, populated by the model validator below.
    window_opens: Optional[datetime] = None      # earliest surcharge-free payment (§ 1.362(d))
    statutory_due: Optional[datetime] = None      # last day WITHOUT surcharge
    grace_period_end: Optional[datetime] = None   # last day WITH surcharge; expiry follows (§ 1.362(e))
    fee_required: bool = True

    @field_validator("patent_number")
    @classmethod
    def normalize_patent(cls, v: str) -> str:
        # Utility patents only; design/plant/reissue numbers require separate routing.
        cleaned = re.sub(r"[^0-9]", "", v)
        if len(cleaned) not in (7, 8):
            raise ValueError(f"Invalid utility patent number: {v!r}")
        return f"US{cleaned}"

    @field_validator("fee_window")
    @classmethod
    def validate_window(cls, v: float) -> float:
        if v not in MAINTENANCE_WINDOWS:
            raise ValueError(f"Unsupported maintenance window: {v}")
        return v

    @field_validator("entity_status")
    @classmethod
    def validate_entity(cls, v: str) -> str:
        # Status sets the fee tier (37 CFR §§ 1.27, 1.29) and can change between windows.
        if v not in ("undiscounted", "small", "micro"):
            raise ValueError(f"Unknown entity status: {v!r}")
        return v

    @field_validator("issue_date", "disclaimed_expiration")
    @classmethod
    def to_utc(cls, v: Optional[datetime]) -> Optional[datetime]:
        # USPTO dates are Eastern calendar events; anchor BEFORE converting to UTC
        # so a midnight boundary never shifts the day across a DST transition.
        if v is None:
            return None
        if v.tzinfo is None:
            v = v.replace(tzinfo=EASTERN)
        return v.astimezone(timezone.utc)

    @model_validator(mode="after")
    def compute_dates(self) -> "MaintenanceFeeNotice":
        # Split whole years + the half-year in months so relativedelta never
        # silently drops the ".5" of a 3.5 / 7.5 / 11.5 window.
        whole_years = int(self.fee_window)
        half_months = 6 if (self.fee_window - whole_years) >= 0.5 else 0

        # Due date is the anniversary; window opens 6 months earlier (§ 1.362(d)).
        self.statutory_due = self.issue_date + relativedelta(
            years=whole_years, months=half_months
        )
        self.window_opens = self.statutory_due - relativedelta(months=6)
        # 6-month grace with surcharge (§ 1.362(e)) — use months, NOT timedelta(180).
        self.grace_period_end = self.statutory_due + relativedelta(months=6)

        # A terminal disclaimer does not move the anniversary; it sets an earlier
        # expiration. If the window opens after that date, no fee is due (MPEP 2506).
        if self.disclaimed_expiration and self.window_opens > self.disclaimed_expiration:
            self.fee_required = False
        return self
```

The final due date and grace boundary must then be run through USPTO business-day rules. Per [37 CFR § 1.7](https://www.ecfr.gov/current/title-37/chapter-I/subchapter-A/part-1/subpart-A/section-1.7), a deadline falling on a Saturday, Sunday, or federal holiday within the District of Columbia extends to the next business day. Apply that extension with a holiday calendar (e.g. the `holidays` PyPI package) to the surcharge-free due date and the grace-period end — not to the intermediate window-open marker. Consult Python's [datetime and timezone documentation](https://docs.python.org/3/library/datetime.html) when normalizing across daylight-saving transitions to avoid the off-by-one that shifts a deadline into the wrong day.

## Known Gotchas & Compliance Traps

**No advance notice exists — never wait for one.** Because § 1.362(d) removes any USPTO obligation to warn a patentee before a fee is due, a parser that fires only on inbound notifications will miss every surcharge-free window and first learn of a fee from the grace-period reminder. Compute the 3.5/7.5/11.5-year dates at ingestion time from the grant date, and treat any arriving notification as reconciliation input, not the trigger.

**`timedelta(days=180)` is not six months.** The grace period and the surcharge-free window are calendar-month spans (§ 1.362(d)–(e)), not fixed day counts. A leap day or a month-length mismatch makes `timedelta(180)` drift up to two days off the true anniversary — enough to mis-classify a payment as on-time or to expire a patent early. Always use `relativedelta(months=6)`, as the model above does.

**Entity status drifts between windows.** The fee amount and surcharge tier depend on small- or micro-entity status (37 CFR §§ 1.27, 1.29), and that status can lapse — for example when a patent is licensed to a large entity between the 7.5- and 11.5-year windows. A parser that caches the entity status from the first notification will under-compute the later fee. Re-read entity status from each notification and treat a change as a `WINDOW_AMBIGUITY` event requiring paralegal verification.

**Terminal disclaimers suppress fees; they do not move them.** Maintenance-fee anniversaries derive solely from the patent's own grant date under § 1.362(a). A terminal disclaimer never shifts them — it sets an earlier expiration, and any window opening after that expiration carries no fee at all. Modeling a disclaimer as an offset to the anniversary produces a phantom deadline; model it as `disclaimed_expiration` and suppress downstream windows instead, as the `fee_required` flag does above.

To keep these failure modes explicit rather than silent, route ambiguous payloads through a deterministic error taxonomy rather than defaulting them:

| Failure Code | Trigger Condition | Operational Response |
|--------------|-------------------|----------------------|
| `MISSING_ISSUE_DATE` | Grant date absent or unparseable | Route to manual review; block auto-docketing |
| `WINDOW_AMBIGUITY` | Multiple windows or a changed entity status detected | Cross-reference the USPTO fee schedule; flag for paralegal verification |
| `DISCLAIMER_UNRESOLVED` | Terminal disclaimer present, expiration date undetermined | Halt suppression logic; trigger a Patent Center register lookup |
| `GRACE_SURCHARGE_ACTIVE` | Current date past due date, before grace end | Apply surcharge tier; escalate billing alert |

The categorization contract these codes conform to is defined in [Schema Validation & Error Categorization](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/), so a rejected maintenance-fee payload raises the same field-level error shape as every other rejected record in the pipeline.

## Integration Point

This parser sits at the tail of the [USPTO Patent Center Web Scraping](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/uspto-patent-center-web-scraping/) fallback: when the Open Data / PatentsView API path degrades and application state is reconstructed from the Patent Center fee tab, the reconstructed grant date and window identifier flow straight into `MaintenanceFeeNotice`. Legacy paper notifications — older fee receipts and reminder letters — reach the same model through the [OCR for Legacy Patent Documents](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/ocr-for-legacy-patent-documents/) path, which supplies the extracted text and its source hash.

The parser is strictly advisory. It never remits a fee, files a petition, or extends a deadline autonomously. Validated notices emit a `DocketEvent` to the deadline pipeline; unparseable payloads land in a dead-letter queue for review. Every emission carries an immutable audit record so any computed date is traceable to the exact source event, extraction method, and rule version that produced it:

```json
{
  "event_id": "uuid-v4",
  "correlation_id": "req-uuid",
  "patent_number": "US12345678",
  "action": "maintenance_fee_parsed",
  "status": "success|partial_failure|rejected",
  "source_vector": "api|html|pdf|ocr",
  "raw_hash": "sha256:...",
  "fee_window": 7.5,
  "entity_status": "small",
  "validation_errors": ["WINDOW_AMBIGUITY"],
  "statutory_due": "2029-08-14T00:00:00Z",
  "grace_period_end": "2030-02-14T00:00:00Z",
  "fee_required": true,
  "timestamp_utc": "2026-05-20T14:32:00Z"
}
```

The downstream date arithmetic — business-day extension, reminder cadence, and the abandonment trigger at 4/8/12 years — is owned by the [Automated Deadline Calculation & Rule Engines](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/) framework, which consumes the `statutory_due` and `grace_period_end` this parser produces.

**Operational Action:** Compute maintenance-fee windows at ingestion from the grant date; never wait for a USPTO notification. Reconcile parsed deadlines nightly against the USPTO fee schedule and the docketing database, flag any discrepancy beyond ±3 days, and for critical deadlines under 60 days trigger multi-channel alerts (email, Slack, SMS) with explicit fallback instructions: manual Patent Center verification, direct portal login, and paralegal sign-off before any fee is remitted.

**Operational Action:** Retain raw payloads, parsed outputs, and audit logs for at least seven years to preserve chain-of-custody for malpractice defense and state-bar audits, and to enable deterministic replay during system migrations. Correspondence and practitioner fields extracted alongside the fee data are gated per [Security & Access Control Boundaries](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/) before any payload enters analytics or reminder pipelines.

## Frequently Asked Questions

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to parse a USPTO maintenance-fee notification into deterministic due dates",
  "description": "Extract a granted patent's issue date and fee window from a USPTO notification and compute the surcharge-free due date, grace-period boundary, and abandonment trigger under 35 U.S.C. § 41(b) and 37 CFR § 1.362.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Extract and hash the source", "text": "Pull the patent number, grant date, fee-window identifier, and entity status from the Patent Center fee tab, bulk data record, or OCR'd reminder, and record a sha256 of the untouched source artifact."},
    {"@type": "HowToStep", "position": 2, "name": "Validate before computing", "text": "Coerce the fields through a strict Pydantic model that rejects malformed patent numbers and unsupported windows, and normalize the Eastern-time grant date to UTC before any date arithmetic."},
    {"@type": "HowToStep", "position": 3, "name": "Derive dates from the grant date", "text": "Compute the surcharge-free due date at the 3.5/7.5/11.5-year anniversary, the window open 6 months earlier, and the grace-period end 6 calendar months after — using relativedelta, not timedelta(180)."},
    {"@type": "HowToStep", "position": 4, "name": "Apply business-day rules and suppress moot windows", "text": "Extend a due date landing on a weekend or federal holiday to the next business day per 37 CFR § 1.7, and mark a window as no-fee-due when a terminal disclaimer's expiration precedes it."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "Does the USPTO send a notice before a maintenance fee is due?", "acceptedAnswer": {"@type": "Answer", "text": "No. Under 37 CFR § 1.362(d) the Office does not mail notices that a maintenance fee is due. It issues only a Maintenance Fee Reminder during the 6-month grace period, after the surcharge-free window has already lapsed, so a docketing system must self-compute every due date from the grant date."}},
    {"@type": "Question", "name": "When are USPTO utility patent maintenance fees due?", "acceptedAnswer": {"@type": "Answer", "text": "Per 35 U.S.C. § 41(b) and 37 CFR § 1.362, the payment window opens at 3, 7, and 11 years after grant and closes surcharge-free at 3.5, 7.5, and 11.5 years. A 6-month grace period with a surcharge follows; if unpaid by 4, 8, or 12 years the patent expires."}},
    {"@type": "Question", "name": "How does a terminal disclaimer affect maintenance fee due dates?", "acceptedAnswer": {"@type": "Answer", "text": "It does not move them. Maintenance-fee anniversaries derive solely from the patent's own grant date under § 1.362(a). A terminal disclaimer sets an earlier expiration, and any window opening after that expiration carries no fee. Model it as a disclaimed-expiration date that suppresses downstream windows, not as an offset to the anniversary."}},
    {"@type": "Question", "name": "Why is timedelta(days=180) wrong for the grace period?", "acceptedAnswer": {"@type": "Answer", "text": "The grace period and surcharge-free window are calendar-month spans, not fixed day counts. A leap day or month-length mismatch makes 180 days drift up to two days off the true anniversary, enough to mis-classify a payment or expire a patent early. Use relativedelta(months=6) instead."}},
    {"@type": "Question", "name": "Should a parsed maintenance-fee date be treated as authoritative?", "acceptedAnswer": {"@type": "Answer", "text": "No. The parser is advisory: it never remits fees or files petitions. The controlling deadline is whatever the USPTO recognizes, every computed value must be traceable via its audit hash, and records that fail validation are quarantined for paralegal review rather than used automatically."}}
  ]
}
</script>

## Related

- [USPTO Patent Center Web Scraping](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/uspto-patent-center-web-scraping/) — the fallback that reconstructs the grant date this parser consumes
- [Schema Validation & Error Categorization](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/) — the field-level error taxonomy the failure codes conform to
- [Automated Deadline Calculation & Rule Engines](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/) — the framework that computes reminders and the abandonment trigger from these dates

← Up to [USPTO Patent Center Web Scraping](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/uspto-patent-center-web-scraping/)
