---
title: "Automating EPO Bulletin PDF Extraction"
description: "Deterministic extraction of the weekly European Patent Bulletin PDF for docketing: vector-vs-raster branching, kind-code parsing, CET normalization, and a fail-closed validation contract."
slug: automating-epo-bulletin-pdf-extraction
type: reference
breadcrumb: "Automating EPO Bulletin PDF Extraction"
datePublished: 2025-11-19
dateModified: 2026-07-02
---

# Automating EPO Bulletin PDF Extraction

Automating EPO Bulletin PDF extraction is the process of turning the weekly European Patent Bulletin — a PDF whose internal structure swings between clean vector text, rasterized legacy scans, and multi-column tables — into validated, deadline-bearing bibliographic records a docketing engine can trust.

The Bulletin is a deadline-critical source: the date a mention is published in it starts statutory clocks (opposition, translation, and renewal windows). A parser that treats every issue as homogeneous will silently drop bibliographic fields, misclassify a publication kind code, or shift a publication date by a day across a daylight-saving boundary — and each of those becomes a mis-computed statutory deadline. This page defines the exact branching pipeline and a single fail-closed ingestion contract, and sits under the [EPO Register Headless Browser Fallback](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/epo-register-headless-browser-fallback/) layer that owns recovery when the PDF alone cannot yield a complete record.

## Technical Specification: What the European Patent Bulletin Is

The European Patent Bulletin is the EPO's official periodical, published every Wednesday under [Article 129 EPC](https://www.epo.org/en/legal/epc/2020/a129.html). Its mandatory content — the entries that must appear for each application and patent — is fixed by [Rule 143 EPC](https://www.epo.org/en/legal/epc/2020/r143.html), which enumerates the bibliographic data the Register (and therefore the Bulletin) carries: publication and grant numbers, dates, applicant and inventor data, IPC/CPC classification, and priority declarations. The mention of grant that starts the nine-month opposition period is itself a Bulletin publication under [Article 97(3) EPC](https://www.epo.org/en/legal/epc/2020/a97.html).

Two format facts drive the whole pipeline:

| Concern | What the Bulletin gives you | Why it breaks naive parsers |
|---|---|---|
| Kind codes | WIPO [ST.16](https://www.wipo.int/standards/en/part_03_standards.html) codes: `A1`/`A2`/`A3` (application), `B1`/`B2`/`B3` (grant, opposition-amended, limitation-amended) | Each code routes to a *different* statutory clock; misreading `B1` as `A1` suppresses the opposition deadline |
| Text layer | Modern issues carry a vector text layer; older/scanned inserts are raster images | The same PDF can mix both, so a single extraction method fails on part of the document |
| Time reference | Publication dates are the EPO calendar date (Munich, `Europe/Berlin`, CET/CEST) | Deadline math done in the server's local time or naive UTC drifts by a day near midnight and across DST |

Publication dates in the Bulletin are calendar dates in the EPO's own time reference, so period computation must apply [Rule 134 EPC](https://www.epo.org/en/legal/epc/2020/r134.html) (extension when a period expires on a day the EPO is not open for receipt of documents) rather than a generic weekend rule. The extraction layer's only job is to recover the raw fields accurately and stamp their provenance; the deadline engine downstream owns the Rule 134 roll-forward.

<svg viewBox="0 0 940 480" role="img" aria-labelledby="epb-title epb-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="epb-title">Per-page Bulletin extraction decision flow</title>
  <desc id="epb-desc">Each Bulletin page enters a per-page branch. A decision node asks whether a vector text layer with at least 50 characters and valid embedded fonts is present. If yes, the vector path runs PyMuPDF get_text('dict') with a header and footer y-coordinate filter. If no, the raster path runs pdf2image then OpenCV preprocessing then Tesseract OCR requiring a mean confidence of at least 75 percent. Both paths converge on a strict Pydantic BulletinRecord validation gate. A valid record is stamped with its source SHA-256 and extraction method and appended to the ledger; an invalid record fails closed and is routed to a dead-letter queue or the EPO Register fallback.</desc>
  <defs>
    <marker id="epb-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <!-- input -->
  <g>
    <rect x="16" y="208" width="118" height="66" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <text x="75" y="237" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">Bulletin page</text>
    <text x="75" y="255" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.7">branch per page</text>
  </g>
  <!-- decision diamond -->
  <g>
    <path d="M245 180L335 241L245 302L155 241Z" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5"/>
    <text x="245" y="228" text-anchor="middle" font-size="10" font-weight="600" fill="currentColor">Vector layer</text>
    <text x="245" y="243" text-anchor="middle" font-size="10" fill="currentColor">&#8805; 50 chars &amp;</text>
    <text x="245" y="258" text-anchor="middle" font-size="10" fill="currentColor">fonts valid?</text>
  </g>
  <!-- branch boxes -->
  <g>
    <rect x="388" y="110" width="252" height="86" rx="12" fill="var(--paper,#fbfaf6)" stroke="var(--teal,#2e6f7a)" stroke-opacity="0.85" stroke-width="1.8"/>
    <text x="514" y="134" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="0.05em" fill="var(--teal,#2e6f7a)">VECTOR PATH</text>
    <text x="514" y="156" text-anchor="middle" font-size="10.5" fill="currentColor">PyMuPDF get_text('dict')</text>
    <text x="514" y="174" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">header/footer y-coordinate filter</text>
  </g>
  <g>
    <rect x="388" y="300" width="252" height="86" rx="12" fill="var(--paper,#fbfaf6)" stroke="var(--plum,#6a3a72)" stroke-opacity="0.85" stroke-width="1.8"/>
    <text x="514" y="324" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="0.05em" fill="var(--plum,#6a3a72)">RASTER PATH</text>
    <text x="514" y="346" text-anchor="middle" font-size="10.5" fill="currentColor">pdf2image &#8594; OpenCV &#8594; Tesseract</text>
    <text x="514" y="364" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">OCR mean confidence &#8805; 75%</text>
  </g>
  <!-- validation gate -->
  <g>
    <rect x="672" y="197" width="176" height="90" rx="12" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8"/>
    <text x="760" y="230" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">BulletinRecord</text>
    <text x="760" y="248" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.75">Pydantic strict</text>
    <text x="760" y="264" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.75">validation gate</text>
  </g>
  <!-- outcomes -->
  <g>
    <rect x="654" y="92" width="208" height="58" rx="10" fill="var(--ink,#1f3a68)" stroke="currentColor" stroke-opacity="0.3" stroke-width="1.2"/>
    <text x="758" y="116" text-anchor="middle" font-size="11" font-weight="700" fill="var(--paper,#fbfaf6)">Pass &#8594; ledger</text>
    <text x="758" y="133" text-anchor="middle" font-size="9" fill="var(--paper,#fbfaf6)" fill-opacity="0.82">sha256 + extraction_method stamped</text>
  </g>
  <g>
    <rect x="606" y="404" width="312" height="58" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8" stroke-dasharray="5 3"/>
    <text x="762" y="428" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">Fail closed</text>
    <text x="762" y="446" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.78">dead-letter queue / EPO Register fallback</text>
  </g>
  <!-- connectors -->
  <g fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.6">
    <path d="M134 241L152 241" marker-end="url(#epb-arrow)"/>
    <path d="M296 209C340 185 350 165 385 158" marker-end="url(#epb-arrow)"/>
    <path d="M296 273C340 297 350 335 385 342" marker-end="url(#epb-arrow)"/>
    <path d="M640 156C660 176 655 200 669 219" marker-end="url(#epb-arrow)"/>
    <path d="M640 344C660 320 655 288 669 265" marker-end="url(#epb-arrow)"/>
    <path d="M760 197L760 153" marker-end="url(#epb-arrow)"/>
    <path d="M760 287L760 401" stroke-dasharray="5 3" marker-end="url(#epb-arrow)"/>
  </g>
  <!-- edge labels -->
  <g font-size="9.5" font-weight="700" fill="currentColor" fill-opacity="0.7">
    <text x="352" y="178" text-anchor="middle">yes</text>
    <text x="352" y="312" text-anchor="middle">no</text>
    <text x="775" y="178" text-anchor="start">valid</text>
    <text x="775" y="350" text-anchor="start">invalid</text>
  </g>
</svg>

## Minimal Reproducible Implementation

The pipeline hinges on one decision — does this page have a trustworthy vector text layer, or must it be rasterized and OCR'd — followed by validation that fails closed. The function below makes that branch explicit, filters running headers/footers by coordinate, normalizes the publication date to a timezone-aware value in the EPO reference zone using the standard-library `zoneinfo` module (never `pytz`), and refuses any record it cannot verify.

```python
from __future__ import annotations

import hashlib
from datetime import datetime
from zoneinfo import ZoneInfo

import fitz  # PyMuPDF
from pydantic import BaseModel, StrictStr, field_validator

# EPO calendar reference for Bulletin dates and Rule 134 period computation.
EPO_TZ = ZoneInfo("Europe/Berlin")  # Munich; CET/CEST

# WIPO ST.16 kind codes that carry a deadline-bearing publication event.
GRANT_KIND_CODES: frozenset[str] = frozenset({"B1", "B2", "B3"})
MIN_VECTOR_CHARS = 50      # below this, treat the page as scanned
MIN_OCR_CONFIDENCE = 75.0  # Tesseract mean confidence floor


class BulletinRecord(BaseModel):
    """One validated Bulletin entry (Rule 143 EPC bibliographic data)."""

    publication_number: StrictStr          # e.g. "EP3765432"
    kind_code: StrictStr                    # WIPO ST.16, e.g. "B1"
    publication_date: datetime              # tz-aware, EPO reference zone
    source_pdf_sha256: StrictStr            # integrity anchor for audit
    extraction_method: StrictStr            # "vector" | "ocr"

    @field_validator("publication_date", mode="before")
    @classmethod
    def to_epo_zone(cls, v: str) -> datetime:
        # Bulletin prints DD.MM.YYYY; parse strictly, never regex-guess,
        # and attach the EPO zone so downstream Rule 134 math is deterministic.
        day = datetime.strptime(v.strip(), "%d.%m.%Y")
        return day.replace(tzinfo=EPO_TZ)

    @field_validator("kind_code")
    @classmethod
    def known_kind(cls, v: str) -> str:
        if not (v[:1] in {"A", "B"} and v[1:].isdigit()):
            raise ValueError(f"Unrecognized ST.16 kind code: {v!r}")
        return v


def extract_page(page: fitz.Page, pdf_bytes: bytes) -> str:
    """Return page text via the vector layer, or signal an OCR fallback.

    Raises FallbackRequired when the vector layer is missing/too sparse or
    the embedded fonts are corrupt — the caller then routes to OCR.
    """
    vector = page.get_text("text").strip()
    fonts = page.get_fonts(full=True)
    if len(vector) >= MIN_VECTOR_CHARS and fonts:
        # Drop running headers/footers by y-coordinate (A4 @ 72 dpi).
        lines = [
            span["text"]
            for block in page.get_text("dict")["blocks"]
            for line in block.get("lines", [])
            for span in line["spans"]
            if 80 < span["bbox"][1] < 780
        ]
        return "\n".join(lines)
    raise FallbackRequired(page.number)  # -> OCR branch (see related page)


class FallbackRequired(Exception):
    """Vector extraction is not trustworthy for this page."""


def sha256_of(pdf_bytes: bytes) -> str:
    # Hash the immutable source once; every record carries it for replay.
    return hashlib.sha256(pdf_bytes).hexdigest()
```

Pair the extractor with a version-pinned kind-code map so the docketing trigger a code resolves to is auditable rather than buried in branch logic:

```yaml
# epo_bulletin_kind_codes.yaml
# Source: WIPO Standard ST.16 (kind-of-document codes) + EPC Art. 97/101/105b
# https://www.wipo.int/standards/en/part_03_standards.html
B1:                       # first grant publication
  event: MENTION_OF_GRANT
  starts_clock: OPPOSITION_9_MONTHS   # EPC Art. 99(1)
B2:                       # amended after opposition
  event: OPPOSITION_AMENDMENT
  starts_clock: TRANSLATION_FILING    # national validation windows
A1:                       # application + search report
  event: APPLICATION_PUBLISHED
  starts_clock: NONE
```

## Known Gotchas & Compliance Traps

- **Mixed vector/raster within one issue.** A single weekly PDF often carries clean vector pages plus a scanned insert or a rasterized correction. Running one method over the whole file drops the scanned portion silently. Mitigation: branch per page, not per document — the `extract_page` guard above rejects sparse or fontless pages and routes only those to OCR, and every page records which `extraction_method` produced it.
- **Kind-code misclassification suppresses the opposition clock.** OCR and column bleed can turn `B1` into `81`, `Bl`, or `A1`. Because only `B`-codes start the nine-month opposition window under Article 99(1) EPC, a misread grant code means no opposition deadline is ever docketed — the most dangerous silent failure here. Mitigation: validate against the ST.16 pattern, cross-check the number/date against the Register, and quarantine any code that fails the check.
- **DST and midnight drift on the publication date.** The Bulletin date is an EPO calendar date, but a Wednesday publication reduced to naive UTC can land on Tuesday, shifting a computed deadline by a day. Mitigation: attach `Europe/Berlin` at parse time (as the validator does), run all period arithmetic against the EPO calendar, and add regression tests around the March/October DST weekends.
- **Multi-column reading order.** PyMuPDF returns spans in layout order, which interleaves adjacent columns and corrupts field boundaries. Mitigation: sort spans by `(column bucket, y, x)` using the x-coordinate to assign a column before joining, and treat any record whose fields fail the strict schema as a `manual_review` case rather than accepting fragments.

## Integration Point

This extractor is the ingestion edge for EPO PDF data inside the broader [Patent Office Portal Sync & Data Ingestion](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/) pipeline. When a page cannot be read from the vector layer, it hands off to the OCR path described in [OCR for Legacy Patent Documents](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/ocr-for-legacy-patent-documents/); when even OCR yields an incomplete record, the [EPO Register Headless Browser Fallback](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/epo-register-headless-browser-fallback/) recovers the missing bibliographic fields from the Register itself. Every raw payload should pass through disciplined [Schema Validation & Error Categorization](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/) before a kind code is trusted enough to move a date.

The `source_pdf_sha256` on each record is the integrity anchor: it makes a computed deadline reproducible from the exact bytes that produced it, and it lets the pipeline deduplicate on worker restart. Because the Bulletin issues weekly, pair the fetch step with the retry discipline from [Implementing Exponential Backoff for Patent APIs](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/wipo-api-async-polling-patterns/implementing-exponential-backoff-for-patent-apis/), and reconcile the extracted numbers against the canonical [EPO Register Sync Architecture](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/epo-register-sync-architecture/) so the PDF is a corroborating source rather than the sole one.

## Frequently Asked Questions

<details>
<summary>Where does the EPO publish the Bulletin and how often?</summary>
<div class="details-body">
The European Patent Bulletin is published every Wednesday under Article 129 EPC, both on the EPO website and as a downloadable PDF. Fetch it on a weekly schedule, hash the bytes on retrieval, and store the immutable file before parsing so any computed deadline can be replayed from its exact source.
</div>
</details>

<details>
<summary>Which kind code starts the opposition deadline?</summary>
<div class="details-body">
The mention of grant is published with a <code>B1</code> kind code, and that Bulletin publication starts the nine-month opposition period under Article 99(1) EPC. A <code>B2</code> reflects a version amended after opposition and <code>B3</code> a version amended after limitation; <code>A</code>-codes are application publications and do not start the opposition clock. Validate the code against WIPO ST.16 and fail closed on anything unrecognized.
</div>
</details>

<details>
<summary>How do I handle a page that has no extractable text?</summary>
<div class="details-body">
Treat missing or sub-threshold vector text (and corrupt embedded fonts) as a signal to rasterize that specific page and run OCR, then reject any OCR output below a mean confidence floor of about 75% and route it to manual review. Branch per page rather than per document, since a single weekly issue frequently mixes vector and scanned pages.
</div>
</details>

<details>
<summary>What timezone should the publication date be stored in?</summary>
<div class="details-body">
Parse the printed <code>DD.MM.YYYY</code> date and attach the EPO reference zone (<code>Europe/Berlin</code>, CET/CEST) using the standard-library <code>zoneinfo</code> module. Run all period arithmetic against the EPO calendar and apply the Rule 134 EPC extension when a period would expire on a day the office is not open, rather than a generic weekend rule.
</div>
</details>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to automate extraction of the European Patent Bulletin PDF for docketing",
  "description": "Turn the weekly European Patent Bulletin PDF into validated, deadline-bearing records by branching vector vs raster extraction, parsing WIPO ST.16 kind codes, normalizing dates to the EPO reference zone, and validating fail-closed.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Fetch and anchor the source", "text": "Retrieve the weekly Bulletin PDF, compute a SHA-256 of the raw bytes, and store the immutable file with its fetch timestamp so every downstream record is replayable."},
    {"@type": "HowToStep", "position": 2, "name": "Branch per page on the text layer", "text": "For each page, use the vector text layer when it yields enough characters and valid embedded fonts; otherwise rasterize that page and run OCR, rejecting output below a mean confidence floor."},
    {"@type": "HowToStep", "position": 3, "name": "Parse and normalize", "text": "Filter running headers/footers by coordinate, resolve WIPO ST.16 kind codes to docketing triggers with a version-pinned map, and attach the Europe/Berlin zone to each publication date."},
    {"@type": "HowToStep", "position": 4, "name": "Validate fail-closed and audit", "text": "Validate each record against a strict Pydantic schema, quarantine any that fail to a dead-letter queue or Register fallback, and carry the source SHA-256 and extraction method for audit."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "Where does the EPO publish the Bulletin and how often?", "acceptedAnswer": {"@type": "Answer", "text": "The European Patent Bulletin is published every Wednesday under Article 129 EPC, both on the EPO website and as a downloadable PDF. Fetch it weekly, hash the bytes on retrieval, and store the immutable file before parsing so any computed deadline can be replayed from its exact source."}},
    {"@type": "Question", "name": "Which kind code starts the opposition deadline?", "acceptedAnswer": {"@type": "Answer", "text": "The mention of grant is published with a B1 kind code, and that Bulletin publication starts the nine-month opposition period under Article 99(1) EPC. B2 reflects a version amended after opposition and B3 a version amended after limitation; A-codes are application publications and do not start the opposition clock. Validate against WIPO ST.16 and fail closed on anything unrecognized."}},
    {"@type": "Question", "name": "How do I handle a page that has no extractable text?", "acceptedAnswer": {"@type": "Answer", "text": "Treat missing or sub-threshold vector text and corrupt embedded fonts as a signal to rasterize that page and run OCR, then reject OCR output below a mean confidence floor of about 75% and route it to manual review. Branch per page rather than per document, since a single issue frequently mixes vector and scanned pages."}},
    {"@type": "Question", "name": "What timezone should the publication date be stored in?", "acceptedAnswer": {"@type": "Answer", "text": "Parse the printed DD.MM.YYYY date and attach the EPO reference zone (Europe/Berlin, CET/CEST) using the standard-library zoneinfo module. Run all period arithmetic against the EPO calendar and apply the Rule 134 EPC extension when a period would expire on a day the office is not open, rather than a generic weekend rule."}}
  ]
}
</script>

## Related

- ← Parent: [EPO Register Headless Browser Fallback](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/epo-register-headless-browser-fallback/)
- [OCR for Legacy Patent Documents](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/ocr-for-legacy-patent-documents/)
- [Schema Validation & Error Categorization](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/)
- [EPO Register Sync Architecture](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/epo-register-sync-architecture/)
- [Implementing Exponential Backoff for Patent APIs](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/wipo-api-async-polling-patterns/implementing-exponential-backoff-for-patent-apis/)
