---
title: WIPO Sequence Listing Format Parsing Guide
description: Parse WIPO ST.26 sequence-listing XML for docketing — extract the application and priority filing dates safely from DTD-based files with no XML namespace.
slug: wipo-sequence-listing-format-parsing-guide
type: reference
breadcrumb: WIPO Sequence Listing Format Parsing Guide
datePublished: 2025-11-18
dateModified: 2026-07-02
---

# WIPO Sequence Listing Format Parsing Guide

A WIPO ST.26 sequence listing is a DTD-based XML file — with an `ST26SequenceListing` root element and **no XML namespace** — whose `ApplicationIdentification` and `EarliestPriorityApplicationIdentification` blocks carry the filing and priority dates a docketing engine must extract before it can anchor any statutory deadline.

Parsing this format correctly is a narrow but high-consequence task: get the priority date wrong and every downstream PCT and national-phase calculation inherits the error. This guide gives the exact structure ST.26 mandates, a single hardened parser that extracts the docketing anchors safely, and the specific ways naive XML code silently produces the wrong date. It is the sequence-listing-specific counterpart to the [WIPO PATENTSCOPE Integration](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/wipo-patentscope-integration/) ingestion layer.

## Technical Specification: What ST.26 Actually Is

WIPO Standard ST.26 defines the presentation of nucleotide and amino acid sequence listings in patent applications as a single XML instance. It became **mandatory on 1 July 2022** for all international and most national/regional applications, replacing the plain-text ST.25 standard. The authoritative source is the [WIPO Standard ST.26 handbook](https://www.wipo.int/standards/en/st26/) and its annexed DTD; sequence content follows the INSDSeq element model shared with the international nucleotide sequence databases.

Two structural facts drive everything below:

- **The file is DTD-based, not namespace-based.** An ST.26 instance opens with an XML declaration and a `DOCTYPE` that names an external DTD (for example `ST26SequenceListing_V1_3.dtd`; the exact version string tracks the DTD release). Element names are unqualified PascalCase — `ApplicationIdentification`, `FilingDate`, `SequenceData` — and there is **no default or prefixed XML namespace**. Any parser configured with a namespace map will match nothing.
- **Dates are calendar dates, not timestamps.** `FilingDate` and the priority `FilingDate` are `YYYY-MM-DD` values with no time and no zone. They denote a legal calendar day at the receiving office, not an instant on the UTC line.

The docketing-relevant subtree is small:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE ST26SequenceListing SYSTEM "ST26SequenceListing_V1_3.dtd">
<ST26SequenceListing originalFreeTextLanguageCode="en" dtdVersion="V1_3"
                     softwareName="WIPO Sequence" softwareVersion="2.3.0"
                     productionDate="2026-01-15">
  <ApplicationIdentification>
    <IPOfficeCode>US</IPOfficeCode>
    <ApplicationNumberText>17/123456</ApplicationNumberText>
    <FilingDate>2026-01-10</FilingDate>
  </ApplicationIdentification>
  <EarliestPriorityApplicationIdentification>
    <IPOfficeCode>US</IPOfficeCode>
    <ApplicationNumberText>63/000000</ApplicationNumberText>
    <FilingDate>2025-01-10</FilingDate>
  </EarliestPriorityApplicationIdentification>
  <SequenceTotalQuantity>2</SequenceTotalQuantity>
  <SequenceData sequenceIDNumber="1"><INSDSeq><!-- ... --></INSDSeq></SequenceData>
  <SequenceData sequenceIDNumber="2"><INSDSeq><!-- ... --></INSDSeq></SequenceData>
</ST26SequenceListing>
```

<svg viewBox="0 0 820 462" role="img" aria-labelledby="st26-tree-title st26-tree-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="st26-tree-title">The ST26SequenceListing element tree: three docketing anchors and the DOCTYPE hardening target</title>
  <desc id="st26-tree-desc">An indented XML element tree for a WIPO ST.26 sequence listing. The DOCTYPE line at the top references an external DTD and is flagged red as an XXE and network-fetch risk that the parser must lock down. Below it, the ST26SequenceListing root contains ApplicationIdentification with a FilingDate (Anchor A, the application filing date), EarliestPriorityApplicationIdentification with a FilingDate (Anchor B, the priority date that becomes the deadline clock's origin), and SequenceTotalQuantity (Anchor C, whose declared count must equal the number of SequenceData elements). The three anchors are highlighted in gold; the DOCTYPE is highlighted in red.</desc>
  <defs>
    <marker id="st26-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <text x="30" y="26" font-size="13" font-weight="700">ST.26 element tree &#8212; three docketing anchors and the DOCTYPE risk</text>
  <!-- ===== DOCTYPE line (hardening target) ===== -->
  <rect x="30" y="44" width="470" height="42" rx="8" fill="#b3341f" fill-opacity="0.10" stroke="#b3341f" stroke-width="2"/>
  <text x="44" y="70" font-size="12" font-family="var(--font-mono,monospace)" fill="#b3341f">&lt;!DOCTYPE ST26SequenceListing SYSTEM "&#8230;.dtd"&gt;</text>
  <!-- connector to red callout -->
  <line x1="500" y1="65" x2="536" y2="65" stroke="#b3341f" stroke-width="1.5" marker-end="url(#st26-arrow)"/>
  <rect x="540" y="42" width="270" height="46" rx="8" fill="#b3341f" fill-opacity="0.08" stroke="#b3341f" stroke-width="1.5"/>
  <text x="552" y="61" font-size="11.5" font-weight="700" fill="#b3341f">External DTD reference</text>
  <text x="552" y="78" font-size="11" fill="currentColor" fill-opacity="0.75">XXE / network fetch &#8212; lock the parser</text>
  <!-- ===== tree rails ===== -->
  <g stroke="currentColor" stroke-width="1.5" fill="none" stroke-opacity="0.45">
    <!-- root -> direct children rail -->
    <path d="M48 142 V377"/>
    <path d="M48 167 H60"/>
    <path d="M48 251 H60"/>
    <path d="M48 335 H60"/>
    <path d="M48 377 H60"/>
    <!-- grandchild rails to the two FilingDate rows -->
    <path d="M78 184 V209 H90"/>
    <path d="M78 268 V293 H90"/>
  </g>
  <!-- ===== root ===== -->
  <rect x="30" y="108" width="470" height="34" rx="7" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-width="1.6"/>
  <text x="44" y="130" font-size="12" font-family="var(--font-mono,monospace)" font-weight="700">&lt;ST26SequenceListing&gt;   &#8212; no XML namespace</text>
  <!-- ApplicationIdentification -->
  <rect x="60" y="150" width="440" height="34" rx="7" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-width="1.3"/>
  <text x="72" y="172" font-size="12" font-family="var(--font-mono,monospace)">&lt;ApplicationIdentification&gt;</text>
  <!-- Anchor A: application FilingDate -->
  <rect x="90" y="192" width="410" height="34" rx="7" fill="var(--gold-soft,#e0b54a)" fill-opacity="0.18" stroke="var(--gold,#c9962b)" stroke-width="1.8"/>
  <text x="102" y="214" font-size="12" font-family="var(--font-mono,monospace)" fill="#8f6410" font-weight="700">&lt;FilingDate&gt;2026-01-10&lt;/FilingDate&gt;</text>
  <line x1="500" y1="209" x2="536" y2="209" stroke="var(--gold,#c9962b)" stroke-width="1.5" marker-end="url(#st26-arrow)"/>
  <rect x="540" y="192" width="270" height="34" rx="8" fill="var(--gold-soft,#e0b54a)" fill-opacity="0.12" stroke="var(--gold,#c9962b)" stroke-width="1.5"/>
  <text x="552" y="213" font-size="11.5" fill="currentColor"><tspan font-weight="700" fill="#8f6410">Anchor A</tspan> &#183; application filing date</text>
  <!-- EarliestPriorityApplicationIdentification -->
  <rect x="60" y="234" width="440" height="34" rx="7" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-width="1.3"/>
  <text x="72" y="256" font-size="11" font-family="var(--font-mono,monospace)">&lt;EarliestPriorityApplicationIdentification&gt;</text>
  <!-- Anchor B: priority FilingDate -->
  <rect x="90" y="276" width="410" height="34" rx="7" fill="var(--gold-soft,#e0b54a)" fill-opacity="0.18" stroke="var(--gold,#c9962b)" stroke-width="1.8"/>
  <text x="102" y="298" font-size="12" font-family="var(--font-mono,monospace)" fill="#8f6410" font-weight="700">&lt;FilingDate&gt;2025-01-10&lt;/FilingDate&gt;</text>
  <line x1="500" y1="293" x2="536" y2="293" stroke="var(--gold,#c9962b)" stroke-width="1.5" marker-end="url(#st26-arrow)"/>
  <rect x="540" y="270" width="270" height="46" rx="8" fill="var(--gold-soft,#e0b54a)" fill-opacity="0.12" stroke="var(--gold,#c9962b)" stroke-width="1.5"/>
  <text x="552" y="289" font-size="11.5"><tspan font-weight="700" fill="#8f6410">Anchor B</tspan> &#183; earliest priority date</text>
  <text x="552" y="306" font-size="11" fill="currentColor" fill-opacity="0.75">the deadline clock's origin</text>
  <!-- Anchor C: SequenceTotalQuantity -->
  <rect x="60" y="318" width="440" height="34" rx="7" fill="var(--gold-soft,#e0b54a)" fill-opacity="0.18" stroke="var(--gold,#c9962b)" stroke-width="1.8"/>
  <text x="72" y="340" font-size="12" font-family="var(--font-mono,monospace)" fill="#8f6410" font-weight="700">&lt;SequenceTotalQuantity&gt;2&lt;/&#8230;&gt;</text>
  <line x1="500" y1="335" x2="536" y2="335" stroke="var(--gold,#c9962b)" stroke-width="1.5" marker-end="url(#st26-arrow)"/>
  <rect x="540" y="318" width="270" height="46" rx="8" fill="var(--gold-soft,#e0b54a)" fill-opacity="0.12" stroke="var(--gold,#c9962b)" stroke-width="1.5"/>
  <text x="552" y="337" font-size="11.5"><tspan font-weight="700" fill="#8f6410">Anchor C</tspan> &#183; declared count</text>
  <text x="552" y="354" font-size="11" fill="currentColor" fill-opacity="0.75">must equal the &lt;SequenceData&gt; tally</text>
  <!-- SequenceData (dim) -->
  <rect x="60" y="360" width="440" height="34" rx="7" fill="currentColor" fill-opacity="0.03" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.6" stroke-dasharray="4 3"/>
  <text x="72" y="382" font-size="12" font-family="var(--font-mono,monospace)" fill="currentColor" fill-opacity="0.6">&lt;SequenceData&gt; &#215;2 &#8212; counted, not docketed</text>
  <!-- ===== legend ===== -->
  <g font-size="11" fill="currentColor">
    <rect x="30" y="420" width="14" height="14" rx="3" fill="var(--gold-soft,#e0b54a)" fill-opacity="0.18" stroke="var(--gold,#c9962b)" stroke-width="1.6"/>
    <text x="52" y="431" fill-opacity="0.8">docketing anchor the parser extracts</text>
    <rect x="330" y="420" width="14" height="14" rx="3" fill="#b3341f" fill-opacity="0.10" stroke="#b3341f" stroke-width="1.6"/>
    <text x="352" y="431" fill-opacity="0.8">hardening target &#8212; never fetch or expand</text>
  </g>
</svg>

## Minimal Reproducible Implementation

Extract only the fields the deadline engine needs, harden the parser against the `DOCTYPE` line, and carry a SHA-256 of the source bytes so any docketed anchor is traceable back to the exact file. `defusedxml.lxml` is deprecated, so this uses `lxml` directly with an explicitly locked-down parser rather than a wrapper.

```python
from __future__ import annotations

import hashlib
from dataclasses import dataclass, field
from datetime import date

from lxml import etree

# ST.26 files carry a DOCTYPE that references an external DTD. Harden the parser
# so it never fetches that DTD or expands entities (XXE guard), while still
# tolerating the DOCTYPE line itself. Spec: WIPO Standard ST.26.
# https://www.wipo.int/standards/en/st26/
_ST26_PARSER = etree.XMLParser(
    resolve_entities=False,  # block entity expansion (XXE)
    no_network=True,         # never fetch the external DTD over the network
    load_dtd=False,          # do not load or parse the referenced DTD
    dtd_validation=False,    # schema validation is a separate, explicit step
    huge_tree=False,         # cap tree size; SequenceData can be very large
)


@dataclass(slots=True)
class St26Anchor:
    """The minimal set of ST.26 fields a docketing engine needs."""

    ip_office_code: str | None = None
    application_number: str | None = None
    filing_date: date | None = None
    priority_office_code: str | None = None
    priority_filing_date: date | None = None
    declared_sequence_count: int | None = None
    actual_sequence_count: int = 0
    source_sha256: str = ""
    warnings: list[str] = field(default_factory=list)


def _text(root: etree._Element, path: str) -> str | None:
    # No namespace map: ST.26 elements are unqualified PascalCase names.
    el = root.find(path)
    return el.text.strip() if el is not None and el.text else None


def _iso_date(value: str | None) -> date | None:
    # ST.26 dates are calendar dates (YYYY-MM-DD) with NO time and NO zone.
    # Parse to a naive date; never convert to UTC (that can shift the day).
    return date.fromisoformat(value) if value else None


def parse_st26_anchor(xml_bytes: bytes) -> St26Anchor:
    """Extract the docketing anchors from a raw ST.26 XML instance."""
    anchor = St26Anchor(source_sha256=hashlib.sha256(xml_bytes).hexdigest())
    root = etree.fromstring(xml_bytes, parser=_ST26_PARSER)

    if root.tag != "ST26SequenceListing":
        anchor.warnings.append(
            f"UNEXPECTED_ROOT: got <{root.tag}>, expected <ST26SequenceListing>."
        )

    anchor.ip_office_code = _text(root, "ApplicationIdentification/IPOfficeCode")
    anchor.application_number = _text(root, "ApplicationIdentification/ApplicationNumberText")
    anchor.filing_date = _iso_date(_text(root, "ApplicationIdentification/FilingDate"))

    anchor.priority_office_code = _text(root, "EarliestPriorityApplicationIdentification/IPOfficeCode")
    anchor.priority_filing_date = _iso_date(_text(root, "EarliestPriorityApplicationIdentification/FilingDate"))

    declared = _text(root, "SequenceTotalQuantity")
    anchor.declared_sequence_count = int(declared) if declared and declared.isdigit() else None
    anchor.actual_sequence_count = len(root.findall("SequenceData"))

    # Integrity guard: the declared total must match the SequenceData elements.
    if anchor.declared_sequence_count != anchor.actual_sequence_count:
        anchor.warnings.append(
            f"COUNT_MISMATCH: SequenceTotalQuantity={anchor.declared_sequence_count} "
            f"but found {anchor.actual_sequence_count} <SequenceData> elements."
        )

    # The docketing anchor is the priority date if present, else the filing date.
    if anchor.priority_filing_date is None and anchor.filing_date is None:
        anchor.warnings.append(
            "NO_ANCHOR_DATE: neither priority nor filing date present; route to review."
        )

    return anchor
```

The function returns data, never dates: resolving the priority date into a PCT or national-phase deadline is the job of a downstream rule engine, and keeping extraction separate from calculation is what lets the same parser feed every jurisdiction.

## Known Gotchas & Compliance Traps

Four failure modes account for almost every wrong anchor pulled from an ST.26 file.

- **Assuming an XML namespace.** ST.26 is DTD-based and its elements are unqualified. Code copied from a namespaced format — passing a `namespaces=` map to `find()` or writing `{http://...}FilingDate` XPaths — matches nothing and returns `None`, which then reads as a missing anchor. Use plain element paths as shown; never invent a namespace URI for ST.26.
- **The DOCTYPE as an XXE and network vector.** Because the file declares an external DTD, a default parser may try to fetch it or expand entities, exposing an XML External Entity attack surface on untrusted third-party filings and stalling on network calls. Lock the parser with `resolve_entities=False`, `no_network=True`, and `load_dtd=False`. This is the same discipline enforced when [validating XML patent filings against XSD schemas](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/validating-xml-patent-filings-against-xsd-schemas/).
- **Converting a date-only value to UTC.** `FilingDate` is a calendar day with no time. Wrapping it as midnight and normalizing to UTC can roll `2026-01-10` back to `2026-01-09` for offices east of Greenwich, silently shifting the priority date by a day and every derived deadline with it. Keep ST.26 dates as naive `date` objects and let the office's local statute decide day boundaries.
- **Declared vs. actual sequence mismatch, and the correction deadline it implies.** A `SequenceTotalQuantity` that disagrees with the number of `SequenceData` elements signals a truncated or malformed listing. A defective or late sequence listing does not just fail parsing — it triggers an *invitation to correct* with its own response window: PCT Rule 13ter.1(a) at the search stage, [USPTO 37 CFR 1.831–1.834](https://www.uspto.gov/web/offices/pac/mpep/s2412.html), and Rule 30 EPC for European filings. That response deadline must itself be captured and docketed, not just logged.

## Integration Point

This parser is one ingestion node, not a deadline calculator. It runs downstream of portal retrieval — the raw ST.26 instance arrives through the [WIPO PATENTSCOPE Integration](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/wipo-patentscope-integration/) layer or a national-office feed — and its `St26Anchor` output flows into the rule engine that applies the [PCT National Phase Entry Rules](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/) framework, where the extracted priority date becomes the 30/31-month clock's origin. The `source_sha256` value is written to the immutable audit trail so any docketed anchor can be replayed against the exact bytes that produced it, and who may override a parsed anchor is governed by the [Security & Access Control Boundaries](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/) module. Any file that raises a `COUNT_MISMATCH` or `NO_ANCHOR_DATE` warning must be quarantined and routed to paralegal review before it reaches active docket state.

## Frequently Asked Questions

<details>
<summary>Does WIPO ST.26 XML use an XML namespace?</summary>
<div class="details-body">
No. ST.26 instances are DTD-based with unqualified PascalCase element names and no default or prefixed namespace. Configure your parser with plain element paths such as <code>ApplicationIdentification/FilingDate</code>; passing a namespace map will match nothing and produce false "missing anchor" errors.
</div>
</details>

<details>
<summary>Since when is ST.26 mandatory, and can I still file an ST.25 listing?</summary>
<div class="details-body">
ST.26 has been mandatory since 1 July 2022 for international applications and most national/regional filings with a filing date on or after that date. Plain-text ST.25 listings are no longer acceptable for those applications; a legacy ST.25 file submitted for a post-transition application will draw an invitation to refile in ST.26 format.
</div>
</details>

<details>
<summary>Should I convert the ST.26 FilingDate to UTC before docketing?</summary>
<div class="details-body">
No. <code>FilingDate</code> and the priority <code>FilingDate</code> are calendar dates with no time component. Treating them as midnight and converting to UTC can shift the day for eastern offices and mis-anchor the priority date. Keep them as naive <code>date</code> values and let the jurisdiction's statute define the day boundary.
</div>
</details>

<details>
<summary>What deadline does a defective or missing sequence listing create?</summary>
<div class="details-body">
The office issues an invitation to correct with a response period — PCT Rule 13ter.1(a), USPTO 37 CFR 1.831–1.834, or Rule 30 EPC depending on the venue. That response deadline is a docketable event in its own right. A <code>COUNT_MISMATCH</code> between <code>SequenceTotalQuantity</code> and the number of <code>SequenceData</code> elements is an early signal that such an invitation is likely.
</div>
</details>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to parse a WIPO ST.26 sequence listing for docketing anchors",
  "description": "Safely extract the application and priority filing dates from a DTD-based WIPO ST.26 XML sequence listing so a docketing engine can anchor statutory deadlines.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Harden the parser", "text": "Parse the ST.26 XML with resolve_entities=False, no_network=True and load_dtd=False so the DOCTYPE's external DTD is never fetched or expanded (XXE guard)."},
    {"@type": "HowToStep", "position": 2, "name": "Use unqualified element paths", "text": "ST.26 has no XML namespace; match anchors with plain paths such as ApplicationIdentification/FilingDate and EarliestPriorityApplicationIdentification/FilingDate."},
    {"@type": "HowToStep", "position": 3, "name": "Keep dates as calendar dates", "text": "Parse FilingDate values as naive YYYY-MM-DD date objects and do not convert to UTC, which could shift the calendar day and mis-anchor the priority date."},
    {"@type": "HowToStep", "position": 4, "name": "Verify integrity and hash the source", "text": "Compare SequenceTotalQuantity against the count of SequenceData elements, record a SHA-256 of the source bytes for the audit trail, and quarantine any file with a mismatch or missing anchor date."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "Does WIPO ST.26 XML use an XML namespace?", "acceptedAnswer": {"@type": "Answer", "text": "No. ST.26 instances are DTD-based with unqualified PascalCase element names and no namespace. Use plain element paths such as ApplicationIdentification/FilingDate; a namespace map matches nothing and causes false missing-anchor errors."}},
    {"@type": "Question", "name": "Since when is ST.26 mandatory, and can I still file an ST.25 listing?", "acceptedAnswer": {"@type": "Answer", "text": "ST.26 has been mandatory since 1 July 2022 for international and most national filings dated on or after that day. Plain-text ST.25 listings are no longer acceptable for those applications and will draw an invitation to refile in ST.26."}},
    {"@type": "Question", "name": "Should I convert the ST.26 FilingDate to UTC before docketing?", "acceptedAnswer": {"@type": "Answer", "text": "No. FilingDate and the priority FilingDate are calendar dates with no time. Converting them to UTC can shift the day for eastern offices and mis-anchor the priority date. Keep them as naive date values and let local statute define the day boundary."}},
    {"@type": "Question", "name": "What deadline does a defective or missing sequence listing create?", "acceptedAnswer": {"@type": "Answer", "text": "The office issues an invitation to correct with a response period under PCT Rule 13ter.1(a), USPTO 37 CFR 1.831-1.834, or Rule 30 EPC. That response deadline is itself docketable, and a SequenceTotalQuantity mismatch is an early signal it is likely."}}
  ]
}
</script>

For authoritative references, consult the [WIPO Standard ST.26 handbook and DTD](https://www.wipo.int/standards/en/st26/), the [WIPO Sequence software and validator](https://www.wipo.int/standards/en/sequence/), and [USPTO MPEP § 2412](https://www.uspto.gov/web/offices/pac/mpep/s2412.html) on ST.26 sequence-listing requirements; Python implementations should rely on the [lxml.etree](https://lxml.de/apidoc/lxml.etree.html) hardened parser and the standard-library [datetime.date](https://docs.python.org/3/library/datetime.html#datetime.date) type. This guide sits under the parent ← [WIPO PATENTSCOPE Integration](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/wipo-patentscope-integration/) framework within the broader [Core Docketing Architecture & Deadline Types](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/) schema; practitioners parsing filings will also want the sibling guide to [validating XML patent filings against XSD schemas](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/validating-xml-patent-filings-against-xsd-schemas/).
