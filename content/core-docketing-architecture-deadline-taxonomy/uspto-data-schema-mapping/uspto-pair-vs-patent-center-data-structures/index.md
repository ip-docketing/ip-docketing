---
title: "USPTO PAIR vs Patent Center Data Structures"
description: "Field-level mapping from legacy PAIR/PEDS XML to Patent Center Open Data Portal JSON — serialization, timezone semantics, event taxonomy, and the validation code a docketing pipeline needs to survive the migration."
slug: uspto-pair-vs-patent-center-data-structures
type: reference
breadcrumb: "PAIR vs Patent Center Data Structures"
datePublished: 2025-11-12
dateModified: 2026-07-02
---

# USPTO PAIR vs Patent Center Data Structures

USPTO PAIR versus Patent Center data structures is the field-level contrast between the retired Patent Application Information Retrieval SOAP/XML feed and the RESTful JSON that the current Patent Center Open Data Portal returns — a contrast a docketing pipeline must resolve exactly, because every mismatched field, timezone, or event code translates directly into a mis-computed statutory deadline.

The retirement of legacy PAIR forced automation off predictable, deeply nested XML and onto a JSON API with different serialization rules, explicit `null` semantics, ISO 8601 UTC timestamps, and a re-cut event taxonomy. This page isolates the exact structural deltas and gives you a single validated ingestion contract so the migration does not silently corrupt your calendar. It is the practitioner-level companion to the parent [USPTO Data Schema Mapping](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/uspto-data-schema-mapping/) layer, which owns the canonical internal schema these payloads must map into.

## Technical Specification: PEDS/PAIR XML vs the Open Data Portal JSON

Legacy Private and Public PAIR data was exposed programmatically through the Patent Examination Data System (PEDS), returning SOAP/XML with deeply nested `<TransactionHistory>` and `<ApplicationStatus>` blocks and lenient string coercion. Patent Center's data is now served through the USPTO Open Data Portal (ODP) API, documented at the [USPTO Developer Hub](https://developer.uspto.gov/) and [data.uspto.gov/apis](https://data.uspto.gov/apis), which returns flat JSON: an `events` (transaction history) array with alphanumeric `eventCode`/`statusCode` values, `documentCodes`, and cursor pagination (`nextPageToken`) instead of offset paging.

Four structural deltas break naive parsers:

| Concern | Legacy PAIR / PEDS (XML) | Patent Center / ODP (JSON) |
|---|---|---|
| Serialization | Nested elements, mixed content | Flat arrays + objects |
| Missing data | Element absent or empty string | Explicit `null` |
| Dates | `MM/DD/YYYY`, implicit local time | ISO 8601 UTC `YYYY-MM-DDTHH:MM:SSZ` |
| Event identity | Numeric `EventCode` (e.g. `1002`) | Alphanumeric `eventCode`/`statusCode`, often split into finer steps |

<svg viewBox="0 0 820 400" role="img" aria-labelledby="delta-title delta-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="delta-title">The four structural deltas between legacy PAIR/PEDS XML and Patent Center ODP JSON</title>
  <desc id="delta-desc">A comparison matrix mapping a single Notice-of-Allowance prosecution event across two representations. The left column is legacy PAIR/PEDS XML; the right column is Patent Center Open Data Portal JSON. Four rows show the divergences a parser must resolve: serialization (nested TransactionHistory elements become a flat events array), null handling (an absent or empty element becomes an explicit null), date format (an implicit-local MM/DD/YYYY string becomes an ISO 8601 UTC instant), and event taxonomy (a numeric EventCode 1002 becomes an alphanumeric eventCode ALLOWED split into finer steps). Each row is joined by an arrow pointing from the XML side to the JSON side.</desc>
  <defs>
    <marker id="delta-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="var(--gold,#c9962b)"/>
    </marker>
  </defs>
  <text x="410" y="20" font-size="14" font-weight="700" text-anchor="middle">One event, two schemas &#8212; the four deltas that break a naive parser</text>
  <!-- column headers -->
  <text x="174" y="52" font-size="12.5" font-weight="700" text-anchor="middle" fill="currentColor" fill-opacity="0.75">Legacy PAIR / PEDS &#183; XML</text>
  <text x="410" y="52" font-size="11" font-weight="700" text-anchor="middle" fill="#8f6410">divergence</text>
  <text x="646" y="52" font-size="12.5" font-weight="700" text-anchor="middle" fill="#277a4c">Patent Center / ODP &#183; JSON</text>
  <!-- ROW 1 — serialization -->
  <g>
    <rect x="24" y="66" width="300" height="62" rx="9" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/>
    <text x="38" y="94" font-size="12.5" font-family="var(--font-mono,ui-monospace,Menlo,monospace)">&#60;TransactionHistory&#62;</text>
    <text x="38" y="114" font-size="10.5" fill="currentColor" fill-opacity="0.6">nested elements, mixed content</text>
    <text x="410" y="92" font-size="11" font-weight="700" text-anchor="middle" fill="#8f6410">serialization</text>
    <line x1="350" y1="107" x2="470" y2="107" stroke="var(--gold,#c9962b)" stroke-width="2" marker-end="url(#delta-arrow)"/>
    <rect x="496" y="66" width="300" height="62" rx="9" fill="#2f8f5b" fill-opacity="0.10" stroke="#2f8f5b" stroke-width="1.5"/>
    <text x="510" y="94" font-size="12.5" font-family="var(--font-mono,ui-monospace,Menlo,monospace)">"events": [ { &#8230; } ]</text>
    <text x="510" y="114" font-size="10.5" fill="currentColor" fill-opacity="0.6">flat arrays + objects</text>
  </g>
  <!-- ROW 2 — null handling -->
  <g>
    <rect x="24" y="136" width="300" height="62" rx="9" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/>
    <text x="38" y="164" font-size="12.5" font-family="var(--font-mono,ui-monospace,Menlo,monospace)">&#60;MailDate/&#62;</text>
    <text x="38" y="184" font-size="10.5" fill="currentColor" fill-opacity="0.6">element absent or empty string</text>
    <text x="410" y="162" font-size="11" font-weight="700" text-anchor="middle" fill="#8f6410">null handling</text>
    <line x1="350" y1="177" x2="470" y2="177" stroke="var(--gold,#c9962b)" stroke-width="2" marker-end="url(#delta-arrow)"/>
    <rect x="496" y="136" width="300" height="62" rx="9" fill="#2f8f5b" fill-opacity="0.10" stroke="#2f8f5b" stroke-width="1.5"/>
    <text x="510" y="164" font-size="12.5" font-family="var(--font-mono,ui-monospace,Menlo,monospace)">"mailDate": null</text>
    <text x="510" y="184" font-size="10.5" fill="currentColor" fill-opacity="0.6">explicit null</text>
  </g>
  <!-- ROW 3 — date format -->
  <g>
    <rect x="24" y="206" width="300" height="62" rx="9" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/>
    <text x="38" y="234" font-size="12.5" font-family="var(--font-mono,ui-monospace,Menlo,monospace)">03/08/2026</text>
    <text x="38" y="254" font-size="10.5" fill="currentColor" fill-opacity="0.6">MM/DD/YYYY &#183; implicit local</text>
    <text x="410" y="232" font-size="11" font-weight="700" text-anchor="middle" fill="#8f6410">date format</text>
    <line x1="350" y1="247" x2="470" y2="247" stroke="var(--gold,#c9962b)" stroke-width="2" marker-end="url(#delta-arrow)"/>
    <rect x="496" y="206" width="300" height="62" rx="9" fill="#2f8f5b" fill-opacity="0.10" stroke="#2f8f5b" stroke-width="1.5"/>
    <text x="510" y="234" font-size="12.5" font-family="var(--font-mono,ui-monospace,Menlo,monospace)">2026-03-08T02:00:00Z</text>
    <text x="510" y="254" font-size="10.5" fill="currentColor" fill-opacity="0.6">ISO 8601 &#183; UTC instant</text>
  </g>
  <!-- ROW 4 — event taxonomy -->
  <g>
    <rect x="24" y="276" width="300" height="62" rx="9" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/>
    <text x="38" y="304" font-size="12.5" font-family="var(--font-mono,ui-monospace,Menlo,monospace)">&#60;EventCode&#62;1002&#60;/&#62;</text>
    <text x="38" y="324" font-size="10.5" fill="currentColor" fill-opacity="0.6">numeric, monolithic</text>
    <text x="410" y="302" font-size="11" font-weight="700" text-anchor="middle" fill="#8f6410">event taxonomy</text>
    <line x1="350" y1="317" x2="470" y2="317" stroke="var(--gold,#c9962b)" stroke-width="2" marker-end="url(#delta-arrow)"/>
    <rect x="496" y="276" width="300" height="62" rx="9" fill="#2f8f5b" fill-opacity="0.10" stroke="#2f8f5b" stroke-width="1.5"/>
    <text x="510" y="304" font-size="12.5" font-family="var(--font-mono,ui-monospace,Menlo,monospace)">"eventCode":"ALLOWED"</text>
    <text x="510" y="324" font-size="10.5" fill="currentColor" fill-opacity="0.6">alphanumeric &#183; finer steps</text>
  </g>
  <text x="410" y="368" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.55">Resolve every row at the ingestion boundary &#8212; each unhandled delta mis-computes a statutory deadline.</text>
</svg>

The most dangerous delta is date semantics for deadline math. Under PAIR, a `<MailingDate>` implicitly carried the weekend/holiday extension logic of [37 CFR § 1.7](https://www.ecfr.gov/current/title-37/chapter-I/subchapter-A/part-1/subpart-A/section-1.7). Patent Center decouples `mailDate` from `receiptDate` and returns both as UTC instants, so your pipeline — not the payload — now owns the business-day roll-forward and must align it to the official USPTO federal-holiday calendar rather than generic OPM observances. Enforce ISO 8601 UTC at the ingestion boundary and reject any `MM/DD/YYYY` string outright.

## Minimal Reproducible Implementation

The following focused ingestion contract validates a single Patent Center ODP event: it fails closed on missing `eventCode`/`statusCode`, rejects any timestamp that is not explicit UTC, and normalizes to a timezone-aware `datetime` using the standard-library `zoneinfo` module (never `pytz`). This is the smallest piece you can drop in front of a deadline engine to stop schema drift at the door.

```python
from __future__ import annotations

from datetime import datetime, timezone
from zoneinfo import ZoneInfo

from pydantic import BaseModel, StrictStr, field_validator

# Patent Center serves UTC instants; docketing UI renders in USPTO local time.
USPTO_TZ = ZoneInfo("America/New_York")  # 37 CFR 1.6 filing-time reference


class PatentCenterEvent(BaseModel):
    """One transaction-history entry from the USPTO Open Data Portal.

    Source: https://data.uspto.gov/apis (Patent Center / ODP event schema).
    """

    eventCode: StrictStr          # alphanumeric, e.g. "ALLOWED", "MCTNF"
    statusCode: StrictStr         # prosecution status, e.g. "PATENTED"
    mailDate: datetime | None = None
    receiptDate: datetime | None = None

    @field_validator("mailDate", "receiptDate", mode="before")
    @classmethod
    def require_utc(cls, v: str | None) -> datetime | None:
        # Reject legacy MM/DD/YYYY and any timestamp without an explicit
        # UTC designator — silent coercion is how deadlines drift by a day.
        if v is None:
            return None
        if not isinstance(v, str) or not v.endswith("Z"):
            raise ValueError(f"Non-UTC or malformed timestamp: {v!r}")
        return datetime.fromisoformat(v.replace("Z", "+00:00"))

    def mailed_local_day(self) -> datetime | None:
        """UTC instant -> USPTO local calendar day (deadline anchor)."""
        if self.mailDate is None:
            return None
        return self.mailDate.astimezone(USPTO_TZ)


# Version-pinned, bidirectional code map keeps new ODP codes translatable
# back to the legacy docketing triggers your rule engine already understands.
EVENT_CODE_MAP: dict[str, str] = {
    "ALLOWED": "NOTICE_OF_ALLOWANCE",  # legacy EventCode 1002
    "MCTNF":   "NON_FINAL_REJECTION",  # response clock starts
    "MCTFR":   "FINAL_REJECTION",
    "ABN":     "ABANDONED",            # terminal — closes open deadlines
}
```

The paired mapping table belongs in version control as a data file, with each row citing the office source it was derived from:

```yaml
# uspto_event_map.yaml
# Source: USPTO Open Data Portal event/status code reference
# https://data.uspto.gov/apis  (review each USPTO API changelog quarterly)
ALLOWED:                    # ODP eventCode
  legacy_event_code: "1002"
  docketing_trigger: NOTICE_OF_ALLOWANCE
  priority: action_required
ABN:
  legacy_event_code: "398"
  docketing_trigger: ABANDONED
  priority: terminal        # overrides all pending actions
```

Because ODP splits monolithic legacy events into granular steps (`ALLOWED`, `ISSUE_FEE_DUE`, `PUBLICATION_READY`), the rule engine must sort the `events` array by date and apply the highest-priority trigger, with terminal states (`PATENTED`, `ABANDONED`, `EXPIRED`) always overriding pending ones. Route the raw payload through disciplined [Schema Validation & Error Categorization](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/) before a code is trusted enough to move a date.

## Known Gotchas & Compliance Traps

- **Silent timezone shift on mail date.** A UTC `mailDate` of `2026-03-08T02:00:00Z` is still March 7 in `America/New_York`. Converting to the local calendar day *after* deadline arithmetic, or skipping conversion entirely, produces off-by-one due dates around midnight and across DST boundaries. Mitigation: normalize to UTC on ingest, run all offset math in UTC, then convert to USPTO local time only for the final calendar-day anchor — and add regression tests for the March/November DST weekends.
- **`receiptDate` earlier than `mailDate`.** Scanner backdating and ODP sync lag can produce a `receiptDate` that precedes `mailDate`. Docketing off the wrong one shifts the response clock. Mitigation: flag the record `PENDING_VERIFICATION`, suppress automatic deadline generation, and escalate to a paralegal rather than guessing.
- **Unmapped event codes fail open.** When the ODP taxonomy adds or renames a code your `EVENT_CODE_MAP` has not caught up to, a permissive parser drops it and no deadline is generated — the most dangerous silent failure in docketing. Mitigation: fail closed on any unknown `eventCode`/`statusCode`, quarantine the payload, and alert operations; treat the mapping file as version-pinned config reviewed against each USPTO API changelog.
- **Rate limits and partial payloads mid-poll.** The ODP API enforces quotas and returns structured errors (`{"error": {"code": 429, ...}}`). Dropping a throttled page leaves a matter with a stale event history. Mitigation: apply the retry discipline from [Implementing Exponential Backoff for Patent APIs](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/wipo-api-async-polling-patterns/implementing-exponential-backoff-for-patent-apis/), and open a circuit breaker that halts docketing *writes* after repeated `5xx` responses while still serving read-only cached state.

## Integration Point

This mapping sits at the ingestion edge of the docketing pipeline. Upstream, the raw JSON arrives from [USPTO Patent Center Web Scraping](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/uspto-patent-center-web-scraping/) or a direct ODP API pull; this page is the normalization contract that turns those bytes into validated events. Downstream, the normalized `docketing_trigger` values feed the deadline engines, and specialized cases such as [Handling USPTO Maintenance Fee Notification Parsing](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/uspto-patent-center-web-scraping/handling-uspto-maintenance-fee-notification-parsing/) consume the same validated event stream.

Every raw payload and every mapping decision must land in an append-only, hash-chained store so a computed deadline is reproducible from its exact inputs — the discipline defined by the [Security & Access Control Boundaries](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/) module, whose audit trail is what defends the calculation against a malpractice claim. When the ODP feed is unavailable or drifts, degrade to cached last-known-good state through the [Building a Fallback Routing System for Patent Dockets](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/building-a-fallback-routing-system-for-patent-dockets/) pattern rather than emitting a bad date. All of this rolls up into the [USPTO Data Schema Mapping](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/uspto-data-schema-mapping/) canonical schema.

## Frequently Asked Questions

<details>
<summary>Is legacy PAIR still available as a data source?</summary>
<div class="details-body">
Public and Private PAIR were retired and their programmatic feed (PEDS) is being superseded by the USPTO Open Data Portal API. Treat any retained PAIR/PEDS cache as a read-only tertiary fallback for last-known state, never as the primary source, and mark records sourced from it with a <code>stale_data</code> flag.
</div>
</details>

<details>
<summary>Why did my parser start returning null where it used to see a value?</summary>
<div class="details-body">
Legacy XML often omitted an element or emitted an empty string for unavailable data, which lenient parsers coerced to a default. Patent Center returns an explicit <code>null</code>. Model those fields as <code>datetime | None</code> and decide per field whether <code>null</code> is acceptable or should route the record to manual review.
</div>
</details>

<details>
<summary>What happens if the mail date falls on a weekend or federal holiday?</summary>
<div class="details-body">
Patent Center no longer folds the extension into the date, so your engine applies 37 CFR 1.7: a due date on a Saturday, Sunday, or DC federal holiday rolls forward to the next business day, checked against the USPTO federal-holiday calendar rather than OPM or state schedules. Log the raw timestamp, the applied rule ID, and the final date.
</div>
</details>

<details>
<summary>How do I keep new ODP event codes from silently dropping deadlines?</summary>
<div class="details-body">
Fail closed. Any <code>eventCode</code> or <code>statusCode</code> not present in your version-pinned mapping file must quarantine the payload and alert operations instead of being ignored. Review the mapping against every USPTO API changelog on a fixed cadence.
</div>
</details>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to map USPTO PAIR data structures to Patent Center Open Data Portal JSON",
  "description": "Migrate a docketing ingestion pipeline from legacy PAIR/PEDS XML to Patent Center ODP JSON by resolving serialization, null, timezone, and event-taxonomy differences with a fail-closed validation contract.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Enforce the ODP JSON contract", "text": "Validate each event with strict types, reject any timestamp that is not explicit ISO 8601 UTC, and model unavailable fields as nullable rather than coercing them."},
    {"@type": "HowToStep", "position": 2, "name": "Normalize time before deadline math", "text": "Convert every mailDate and receiptDate to UTC on ingest, run offset arithmetic in UTC, then convert to USPTO local time using zoneinfo only for the final calendar-day anchor."},
    {"@type": "HowToStep", "position": 3, "name": "Translate the event taxonomy", "text": "Map alphanumeric ODP eventCode and statusCode values back to legacy docketing triggers with a version-pinned bidirectional table, and fail closed on any unmapped code."},
    {"@type": "HowToStep", "position": 4, "name": "Apply priority and audit", "text": "Sort events by date, let terminal states override pending actions, and record the raw payload, mapping version, and holiday rule in an append-only audit trail for reproducibility."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "Is legacy PAIR still available as a data source?", "acceptedAnswer": {"@type": "Answer", "text": "Public and Private PAIR were retired and PEDS is being superseded by the USPTO Open Data Portal API. Treat any retained PAIR/PEDS cache as a read-only tertiary fallback marked with a stale_data flag, never as the primary source."}},
    {"@type": "Question", "name": "Why did my parser start returning null where it used to see a value?", "acceptedAnswer": {"@type": "Answer", "text": "Legacy XML often omitted an element or emitted an empty string, which lenient parsers coerced to a default. Patent Center returns an explicit null, so model those fields as datetime or None and decide per field whether null is acceptable or should route to manual review."}},
    {"@type": "Question", "name": "What happens if the mail date falls on a weekend or federal holiday?", "acceptedAnswer": {"@type": "Answer", "text": "Patent Center no longer folds the extension into the date, so your engine applies 37 CFR 1.7: a due date on a Saturday, Sunday, or DC federal holiday rolls forward to the next business day, checked against the USPTO federal-holiday calendar, with the raw timestamp and applied rule logged."}},
    {"@type": "Question", "name": "How do I keep new ODP event codes from silently dropping deadlines?", "acceptedAnswer": {"@type": "Answer", "text": "Fail closed. Any eventCode or statusCode not present in your version-pinned mapping file must quarantine the payload and alert operations instead of being ignored, and the mapping should be reviewed against every USPTO API changelog."}}
  ]
}
</script>

## Related

- ← Parent: [USPTO Data Schema Mapping](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/uspto-data-schema-mapping/)
- [USPTO Patent Center Web Scraping](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/uspto-patent-center-web-scraping/)
- [Schema Validation & Error Categorization](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/)
- [Handling USPTO Maintenance Fee Notification Parsing](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/uspto-patent-center-web-scraping/handling-uspto-maintenance-fee-notification-parsing/)
- [Security & Access Control Boundaries](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/)
