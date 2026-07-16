---
title: "Schema Validation & Error Categorization"
description: "The validation and quarantine gate for IP docketing ingestion — jurisdiction-pinned JSON/XSD schemas, a three-tier error taxonomy mapped to statutory risk, Pydantic error envelopes, deterministic audit hashing, and regression tests against known office payloads."
slug: schema-validation-error-categorization
type: guide
breadcrumb: "Schema Validation & Error Categorization"
datePublished: 2025-11-08
dateModified: 2026-07-02
---

# Schema Validation & Error Categorization

In patent and IP docketing automation, raw data acquisition is never synonymous with production readiness. Every record entering a firm's docketing system must traverse deterministic validation gates before deadline calculations, routing logic, or compliance checks execute. Schema validation is the structural firewall between external office feeds and the authoritative case database: a malformed priority claim, a truncated action code, or a misaligned jurisdiction identifier that slips through becomes a missed statutory deadline months later. The specific gap this page closes is turning a patent office's inconsistent, versioned, silently drifting payloads into a binary, auditable decision — *admit this record, quarantine it for review, or enrich it in the background* — with an error category that tells the pipeline exactly what to do next.

This gate sits inside the [Patent Office Portal Sync & Data Ingestion](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/) pipeline, immediately before the point where an acquired payload becomes a base date. It consumes raw records from the [USPTO Patent Center Web Scraping](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/uspto-patent-center-web-scraping/), [EPO Register Headless Browser Fallback](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/epo-register-headless-browser-fallback/), and [WIPO API Async Polling Patterns](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/wipo-api-async-polling-patterns/) adapters, and it emits only validated canonical events into the ledger the [Automated Deadline Calculation & Rule Engines](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/) framework reads from. Everything below is the reference an engineer implements that gate against.

<svg viewBox="0 0 980 490" role="img" aria-labelledby="valgate-title valgate-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="valgate-title">Schema validation and error-categorization decision flow</title>
  <desc id="valgate-desc">A raw payload carrying a provenance stamp enters the gate and passes through four sequential stages: stage 1 pre-normalize (NFC folding and control-character stripping), stage 2 schema select by jurisdiction and schema_version, stage 3 structural validation with jsonschema and lxml XSD, and stage 4 semantic validation of dates and check digits. All errors are collected and the record inherits its highest-severity tier at a decision node, which fans into three outcomes: CRITICAL routes to quarantine and blocks base-date calculation (example codes MISSING_FILING_DATE and SCHEMA_VERSION_MISMATCH); WARNING is provisionally ingested and queued for paralegal review within 24 hours (MISMATCHED_APPLICANT_NAME and DUPLICATE_APPLICATION_NUMBER); INFO is accepted with asynchronous background enrichment (ABSTRACT_TRUNCATED and DRAWINGS_MISSING). Every outcome writes one immutable record to an append-only audit ledger holding the SHA-256 payload hash, schema_version, UTC timestamp, and routing decision.</desc>
  <defs>
    <marker id="valgate-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <text x="20" y="16" font-size="10.5" font-weight="700" letter-spacing="0.06em" fill="currentColor" fill-opacity="0.6">VALIDATION &amp; CATEGORIZATION GATE</text>
  <!-- incoming arrow -->
  <path d="M6 77L18 77" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5" marker-end="url(#valgate-arrow)"/>
  <!-- entry: raw payload -->
  <g>
    <rect x="20" y="46" width="128" height="62" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <text x="84" y="80" text-anchor="middle" font-size="12.5" font-weight="700" fill="currentColor">Raw payload</text>
    <text x="84" y="96" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.7">+ provenance stamp</text>
  </g>
  <!-- pipeline stages 1..4 -->
  <g>
    <rect x="168" y="46" width="150" height="62" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"/>
    <circle cx="243" cy="62" r="10" fill="var(--ink,#1f3a68)"/>
    <text x="243" y="66" text-anchor="middle" font-size="11" font-weight="700" fill="var(--paper,#fbfaf6)">1</text>
    <text x="243" y="87" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">Pre-normalize</text>
    <text x="243" y="101" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.7">NFC · strip control chars</text>
  </g>
  <g>
    <rect x="338" y="46" width="168" height="62" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"/>
    <circle cx="422" cy="62" r="10" fill="var(--ink,#1f3a68)"/>
    <text x="422" y="66" text-anchor="middle" font-size="11" font-weight="700" fill="var(--paper,#fbfaf6)">2</text>
    <text x="422" y="87" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">Schema select</text>
    <text x="422" y="101" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.7">jurisdiction + schema_version</text>
  </g>
  <g>
    <rect x="526" y="46" width="168" height="62" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"/>
    <circle cx="610" cy="62" r="10" fill="var(--ink,#1f3a68)"/>
    <text x="610" y="66" text-anchor="middle" font-size="11" font-weight="700" fill="var(--paper,#fbfaf6)">3</text>
    <text x="610" y="87" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">Structural validation</text>
    <text x="610" y="101" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.7">jsonschema · lxml XSD</text>
  </g>
  <g>
    <rect x="714" y="46" width="150" height="62" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"/>
    <circle cx="789" cy="62" r="10" fill="var(--ink,#1f3a68)"/>
    <text x="789" y="66" text-anchor="middle" font-size="11" font-weight="700" fill="var(--paper,#fbfaf6)">4</text>
    <text x="789" y="87" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">Semantic validation</text>
    <text x="789" y="101" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.7">dates · check digits</text>
  </g>
  <!-- stage arrows -->
  <g fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5">
    <path d="M148 77L166 77" marker-end="url(#valgate-arrow)"/>
    <path d="M318 77L336 77" marker-end="url(#valgate-arrow)"/>
    <path d="M506 77L524 77" marker-end="url(#valgate-arrow)"/>
    <path d="M694 77L712 77" marker-end="url(#valgate-arrow)"/>
  </g>
  <!-- decision diamond: highest-severity tier -->
  <path d="M789 108L789 128" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5" marker-end="url(#valgate-arrow)"/>
  <g>
    <path d="M789 130L841 172L789 214L737 172Z" fill="var(--paper-2,#f3eedf)" stroke="var(--ink,#1f3a68)" stroke-width="1.6"/>
    <text x="789" y="168" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">Highest</text>
    <text x="789" y="182" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">tier?</text>
  </g>
  <text x="726" y="130" text-anchor="end" font-size="9" fill="currentColor" fill-opacity="0.7">all errors collected;</text>
  <text x="726" y="142" text-anchor="end" font-size="9" fill="currentColor" fill-opacity="0.7">worst severity wins</text>
  <!-- fan-out arrows to tier outcomes -->
  <g fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5">
    <path d="M760 195C560 235 300 210 170 246" marker-end="url(#valgate-arrow)"/>
    <path d="M789 216L560 246" marker-end="url(#valgate-arrow)"/>
    <path d="M818 195C880 225 860 220 810 246" marker-end="url(#valgate-arrow)"/>
  </g>
  <text x="360" y="228" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--plum,#6a3a72)">CRITICAL</text>
  <text x="560" y="238" text-anchor="middle" font-size="9.5" font-weight="700" fill="#8f6410">WARNING</text>
  <text x="866" y="228" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--teal,#2e6f7a)">INFO</text>
  <!-- outcome cards -->
  <!-- CRITICAL -->
  <g>
    <rect x="20" y="250" width="300" height="104" rx="10" fill="var(--plum,#6a3a72)" fill-opacity="0.1" stroke="var(--plum,#6a3a72)" stroke-width="1.8"/>
    <rect x="36" y="266" width="104" height="24" rx="6" fill="var(--plum,#6a3a72)"/>
    <text x="88" y="282" text-anchor="middle" font-size="11" font-weight="700" fill="var(--paper,#fbfaf6)">CRITICAL</text>
    <text x="152" y="283" font-size="11.5" font-weight="700" fill="var(--plum,#6a3a72)">&#8594; quarantine</text>
    <text x="36" y="312" font-size="10" fill="currentColor" fill-opacity="0.82">Ingestion halted — blocks base-date calc</text>
    <text x="36" y="330" font-size="9" font-family="var(--font-mono,monospace)" fill="currentColor" fill-opacity="0.68">MISSING_FILING_DATE</text>
    <text x="36" y="344" font-size="9" font-family="var(--font-mono,monospace)" fill="currentColor" fill-opacity="0.68">SCHEMA_VERSION_MISMATCH</text>
  </g>
  <!-- WARNING -->
  <g>
    <rect x="340" y="250" width="300" height="104" rx="10" fill="var(--gold-soft,#e0b54a)" fill-opacity="0.16" stroke="var(--gold,#c9962b)" stroke-width="1.8"/>
    <rect x="356" y="266" width="104" height="24" rx="6" fill="#8f6410"/>
    <text x="408" y="282" text-anchor="middle" font-size="11" font-weight="700" fill="var(--paper,#fbfaf6)">WARNING</text>
    <text x="472" y="283" font-size="11.5" font-weight="700" fill="#8f6410">&#8594; provisional</text>
    <text x="356" y="312" font-size="10" fill="currentColor" fill-opacity="0.82">Ingested + paralegal review &#8804; 24h</text>
    <text x="356" y="330" font-size="9" font-family="var(--font-mono,monospace)" fill="currentColor" fill-opacity="0.68">MISMATCHED_APPLICANT_NAME</text>
    <text x="356" y="344" font-size="9" font-family="var(--font-mono,monospace)" fill="currentColor" fill-opacity="0.68">DUPLICATE_APPLICATION_NUMBER</text>
  </g>
  <!-- INFO -->
  <g>
    <rect x="660" y="250" width="300" height="104" rx="10" fill="var(--teal,#2e6f7a)" fill-opacity="0.12" stroke="var(--teal,#2e6f7a)" stroke-width="1.8"/>
    <rect x="676" y="266" width="104" height="24" rx="6" fill="var(--teal,#2e6f7a)"/>
    <text x="728" y="282" text-anchor="middle" font-size="11" font-weight="700" fill="var(--paper,#fbfaf6)">INFO</text>
    <text x="792" y="283" font-size="11.5" font-weight="700" fill="var(--teal,#2e6f7a)">&#8594; enrich</text>
    <text x="676" y="312" font-size="10" fill="currentColor" fill-opacity="0.82">Accepted — async background enrichment</text>
    <text x="676" y="330" font-size="9" font-family="var(--font-mono,monospace)" fill="currentColor" fill-opacity="0.68">ABSTRACT_TRUNCATED</text>
    <text x="676" y="344" font-size="9" font-family="var(--font-mono,monospace)" fill="currentColor" fill-opacity="0.68">DRAWINGS_MISSING</text>
  </g>
  <!-- audit-write arrows -->
  <g fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5" stroke-dasharray="4 3">
    <path d="M170 354L170 396" marker-end="url(#valgate-arrow)"/>
    <path d="M490 354L490 396" marker-end="url(#valgate-arrow)"/>
    <path d="M810 354L810 396" marker-end="url(#valgate-arrow)"/>
  </g>
  <!-- append-only audit ledger -->
  <g>
    <rect x="20" y="398" width="940" height="72" rx="10" fill="var(--ink,#1f3a68)"/>
    <text x="490" y="424" text-anchor="middle" font-size="13" font-weight="700" fill="var(--paper,#fbfaf6)">Append-only audit ledger &#8212; one immutable record per validation event</text>
    <text x="490" y="447" text-anchor="middle" font-size="10.5" font-family="var(--font-mono,monospace)" fill="var(--paper,#fbfaf6)" fill-opacity="0.85">sha256(payload) · schema_version · validated_at (UTC) · routing_decision</text>
    <text x="490" y="462" text-anchor="middle" font-size="9" fill="var(--paper,#fbfaf6)" fill-opacity="0.65">hash + redacted field paths only — never raw applicant content</text>
  </g>
</svg>

## Compliance & Scope Boundaries

This subsystem validates structure and categorizes failures; it does **not** compute deadlines, roll dates off non-working days, or make legal judgments. That separation is a compliance boundary, not a stylistic one: the moment validation logic starts "fixing" a suspect filing date it becomes an unauditable source of truth, and a reviewer can no longer distinguish what the office returned from what the pipeline inferred.

Concretely, the gate is permitted to normalize whitespace and encoding, select and pin a schema version, reject or flag non-conforming payloads, and record an audit entry. It is prohibited from mutating substantive field values, from silently coercing types that change meaning (a two-digit year is not a valid four-digit filing year), and from admitting any record whose provenance stamp — source URL, retrieval timestamp, access rule — is incomplete, because ingestion admissibility is defined upstream by the [Patent Office Portal Sync & Data Ingestion](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/) contract.

Two further constraints are non-negotiable in a legal-tech context. First, confidentiality: unpublished application data acquired under 37 CFR § 1.14 and pre-publication PCT data must never be written to logs in the clear — validation records store a hash and redacted field paths, never raw applicant content. Second, schema drift is a formal compliance event, not a maintenance chore. When a patent office changes a response format or deprecates an endpoint, the gate must reject non-conforming payloads until the corresponding schema version is deployed and reviewed, so that paralegals and attorneys only ever interact with structurally verified records. Access to change the tier rules or approve a new schema version is itself governed by the [Security & Access Control Boundaries](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/) model.

## Prerequisites & Dependency Map

The validation gate is a stateless transformation stage with a small, pinned dependency surface. Before implementing it, the following must be in place:

- **Upstream payloads with provenance.** Each raw record arrives already stamped by the acquisition adapters with `source_url`, `retrieved_at` (UTC), and the `access_rule` it was collected under. Records without complete provenance are rejected before validation runs.
- **Versioned schema artifacts.** JSON Schema documents (draft 2020-12) for API payloads and XSD files for XML filings, stored in a dedicated version-controlled repository, one revision per office release. XML-specific validation detail lives in the [Validating XML Patent Filings Against XSD Schemas](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/validating-xml-patent-filings-against-xsd-schemas/) guide.
- **Library versions (pinned).** `jsonschema>=4.21` for draft-aware JSON validation, `lxml>=5.1` for XSD enforcement, and `pydantic>=2.6` for the error envelope and canonical event models. Date handling uses the standard-library `zoneinfo` module — never `pytz`.
- **A canonical event target.** The `DocketEvent` shape defined by the [Core Docketing Architecture & Deadline Types](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/) reference, which every validated record is mapped onto.
- **An append-only audit sink.** A WORM-compliant object store or an append-only database table for validation records.

```yaml
# config/schemas/registry.yaml
# Schema registry: one pinned revision per office response format.
# JSON Schema draft reference: https://json-schema.org/draft/2020-12/release-notes
schemas:
  - office: USPTO                       # https://developer.uspto.gov/api-catalog
    format: json
    schema_version: "uspto-patent-center-2024.2"
    path: schemas/uspto/patent_center_2024_2.json
    regulatory_ref: "37 CFR 1.14"       # https://www.ecfr.gov/current/title-37/section-1.14
  - office: EPO                         # https://www.epo.org/en/searching-for-patents/data/web-services/ops
    format: xml
    schema_version: "epo-ops-register-1.3.19"
    path: schemas/epo/ops_register_1_3_19.xsd
    regulatory_ref: "EPC Rule 143"      # https://www.epo.org/en/legal/epc
  - office: WIPO                        # https://patentscope.wipo.int
    format: xml
    schema_version: "wipo-st96-6.0"     # https://www.wipo.int/standards/en/st96/
    path: schemas/wipo/st96_6_0.xsd
    regulatory_ref: "PCT Rule 47"
```

## Step-by-Step Implementation

The validator operates as a stateless pipeline with strict separation between schema definition, validation execution, and error serialization. Each step below is independently verifiable.

### Step 1 — Pre-normalization

Payloads from scraping and headless-browser adapters carry inconsistent whitespace, mojibake, and stray control characters. Normalize *before* schema validation to prevent false-positive `CRITICAL` errors. Normalization is limited to representation, never meaning.

```python
import unicodedata
from typing import Any


def prenormalize(raw: str) -> str:
    """Collapse representation noise without altering substantive values."""
    # NFC unicode folding + strip C0/C1 control chars except tab/newline
    text = unicodedata.normalize("NFC", raw)
    cleaned = "".join(
        ch for ch in text
        if ch in ("\t", "\n") or unicodedata.category(ch)[0] != "C"
    )
    return cleaned.strip()
```

### Step 2 — Define the tier taxonomy

A flat error log is operationally useless in high-volume docketing. Error categorization dictates downstream routing, SLA enforcement, and paralegal workload. Implement a three-tier taxonomy aligned with docketing impact and statutory risk:

| Tier | Classification | Docketing Impact | Routing & SLA | Example Error Codes |
|------|----------------|------------------|---------------|---------------------|
| `CRITICAL` | Structural/compliance blocker | Ingestion halted. No deadlines calculated until resolved. | Synchronous alert to ops manager; blocks downstream routing. | `MISSING_FILING_DATE`, `INVALID_PRIORITY_CLAIM_FORMAT`, `SCHEMA_VERSION_MISMATCH` |
| `WARNING` | Semantic/contextual ambiguity | Record ingested with a provisional flag. Requires paralegal review within 24h. | Queued in review dashboard with pre-filled correction templates. | `MISMATCHED_APPLICANT_NAME`, `NON_STANDARD_ACTION_CODE`, `DUPLICATE_APPLICATION_NUMBER` |
| `INFO` | Metadata/enrichment gap | Record ingested. Logged for batch enrichment or fallback processing. | Asynchronous enrichment job; zero workflow interruption. | `ABSTRACT_TRUNCATED`, `DRAWINGS_MISSING`, `NON_CANONICAL_TITLE_CASE` |

Each error code maps to a documented remediation playbook. `CRITICAL` errors trigger immediate escalation and block base-date calculation. `WARNING` errors populate a paralegal review queue with contextual guidance. `INFO` errors feed background enrichment without interrupting core docketing.

### Step 3 — Structural validation

For JSON payloads, use `jsonschema` with a draft-aware validator; for XML, `lxml` provides XSD compliance checking. The validator below extracts, categorizes, and serializes errors according to the tier taxonomy. It is stateless and thread-safe once constructed.

```python
import hashlib
import logging
from dataclasses import dataclass, field
from enum import Enum
from typing import Any

import jsonschema
from jsonschema.exceptions import ValidationError
from lxml import etree

logger = logging.getLogger(__name__)


class ErrorTier(str, Enum):
    CRITICAL = "CRITICAL"
    WARNING = "WARNING"
    INFO = "INFO"


@dataclass
class ValidationResult:
    payload_id: str
    is_valid: bool
    tier: ErrorTier | None = None
    errors: list[dict[str, Any]] = field(default_factory=list)
    payload_hash: str | None = None


class DocketSchemaValidator:
    """Stateless validator for patent docketing payloads."""

    # Map schema paths to error tiers by docketing/statutory impact.
    TIER_RULES: dict[str, ErrorTier] = {
        "filing_date": ErrorTier.CRITICAL,
        "priority_claim": ErrorTier.CRITICAL,
        "schema_version": ErrorTier.CRITICAL,
        "applicant_name": ErrorTier.WARNING,
        "action_code": ErrorTier.WARNING,
        "application_number": ErrorTier.WARNING,
        "abstract": ErrorTier.INFO,
        "drawings": ErrorTier.INFO,
        "title": ErrorTier.INFO,
    }

    def __init__(
        self,
        json_schema: dict[str, Any] | None = None,
        xsd_path: str | None = None,
    ) -> None:
        self.json_validator = (
            jsonschema.Draft202012Validator(json_schema) if json_schema else None
        )
        self.xsd_schema = (
            etree.XMLSchema(etree.parse(xsd_path)) if xsd_path else None
        )

    def _hash(self, payload: Any) -> str:
        return hashlib.sha256(str(payload).encode("utf-8")).hexdigest()

    def _map_path_to_tier(self, path: str) -> ErrorTier:
        for key, tier in self.TIER_RULES.items():
            if key in path:
                return tier
        return ErrorTier.WARNING  # Fail-safe: unmapped paths never auto-pass.

    def validate_json(self, payload: dict[str, Any]) -> ValidationResult:
        result = ValidationResult(
            payload_id=str(payload.get("application_number", "UNKNOWN")),
            is_valid=True,
            payload_hash=self._hash(payload),
        )
        if self.json_validator is None:
            raise RuntimeError("JSON schema not initialized")

        # Collect ALL errors, not just the first — one payload can carry
        # a CRITICAL and several INFO defects; the record inherits the
        # highest-severity tier.
        highest: ErrorTier | None = None
        for err in self.json_validator.iter_errors(payload):
            path = ".".join(map(str, err.absolute_path)) or "<root>"
            tier = self._map_path_to_tier(path)
            highest = _max_tier(highest, tier)
            result.errors.append(
                {"code": "SCHEMA_VIOLATION", "path": path,
                 "message": err.message, "tier": tier.value}
            )

        if result.errors:
            result.is_valid = highest != ErrorTier.INFO
            result.tier = highest
            logger.warning(
                "JSON validation flagged %s (%s): %d issue(s)",
                result.payload_id, highest, len(result.errors),
            )
        return result

    def validate_xml(self, xml_bytes: bytes) -> ValidationResult:
        if self.xsd_schema is None:
            raise RuntimeError("XSD schema not initialized")
        # recover=False forces hard failure instead of silently dropping
        # nodes; no_network blocks external entity resolution (XXE guard).
        parser = etree.XMLParser(recover=False, no_network=True, resolve_entities=False)
        try:
            doc = etree.fromstring(xml_bytes, parser=parser)
            self.xsd_schema.assertValid(doc)
            return ValidationResult(
                payload_id=doc.findtext(".//application-number") or "UNKNOWN",
                is_valid=True,
                payload_hash=self._hash(xml_bytes),
            )
        except (etree.XMLSchemaError, etree.XMLSyntaxError) as err:
            # Detailed XSD error mapping lives in the XSD validation guide.
            return ValidationResult(
                payload_id="XML_PARSE_ERROR",
                is_valid=False,
                tier=ErrorTier.CRITICAL,
                errors=[{"code": "XSD_VIOLATION", "message": str(err),
                         "tier": ErrorTier.CRITICAL.value}],
                payload_hash=self._hash(xml_bytes),
            )


def _max_tier(a: ErrorTier | None, b: ErrorTier) -> ErrorTier:
    order = {ErrorTier.INFO: 0, ErrorTier.WARNING: 1, ErrorTier.CRITICAL: 2}
    return b if a is None or order[b] > order[a] else a
```

The full XSD parsing rules — namespace drift, silent node truncation, and the `recover=False` rationale — are covered in depth in the [Validating XML Patent Filings Against XSD Schemas](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/validating-xml-patent-filings-against-xsd-schemas/) guide.

### Step 4 — Semantic validation

Structural conformance is necessary but not sufficient. A payload can be schema-valid yet semantically wrong: a `filing_date` in the future, a `priority_claim` earlier than the priority document's own filing date, or an `application_number` whose check digit fails. Run these post-structural checks and downgrade or escalate the tier accordingly — a future filing date is `CRITICAL`, a non-canonical title is `INFO`.

## API Contract & Schema

The gate exposes a single deterministic contract. Callers submit a raw payload with provenance; they receive a typed envelope that is safe to persist and safe to route on. The Pydantic models below define that contract and the audit hash construction.

```python
from datetime import datetime, timezone
from zoneinfo import ZoneInfo
from pydantic import BaseModel, Field, field_validator


class ErrorDetail(BaseModel):
    code: str
    path: str
    message: str
    tier: ErrorTier


class ValidationEnvelope(BaseModel):
    """Serializable, audit-safe result of one validation pass."""
    payload_id: str
    schema_version: str
    is_valid: bool
    tier: ErrorTier | None = None
    errors: list[ErrorDetail] = Field(default_factory=list)
    payload_hash: str                         # SHA-256 of raw bytes
    validated_at: datetime                    # timezone-aware UTC
    routing_decision: str                     # "admit" | "quarantine" | "enrich"

    @field_validator("validated_at")
    @classmethod
    def _must_be_utc(cls, v: datetime) -> datetime:
        if v.tzinfo is None or v.utcoffset() != timezone.utc.utcoffset(None):
            raise ValueError("validated_at must be timezone-aware UTC")
        return v


def build_envelope(result: ValidationResult, schema_version: str) -> ValidationEnvelope:
    decision = "admit"
    if result.tier is ErrorTier.CRITICAL:
        decision = "quarantine"
    elif result.tier is ErrorTier.INFO:
        decision = "enrich"
    return ValidationEnvelope(
        payload_id=result.payload_id,
        schema_version=schema_version,
        is_valid=result.is_valid,
        tier=result.tier,
        errors=[ErrorDetail(**e) for e in result.errors],
        payload_hash=result.payload_hash or "",
        # Acquisition time is stored in office-local tz upstream; the audit
        # stamp is always UTC. Never apply non-working-day rolls here.
        validated_at=datetime.now(ZoneInfo("UTC")),
        routing_decision=decision,
    )
```

The **idempotency key** for a validation record is `sha256(payload_hash + schema_version)`. Re-validating the same bytes against the same schema version must produce an identical key, so a retry or nightly re-scan collapses onto one audit entry rather than appending a duplicate. A change in `payload_hash` under the same office/application key is source drift — surfaced to the [Automated Deadline Calculation & Rule Engines](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/) layer as a re-computation signal, never a silent overwrite.

### Audit trail requirements

Every validation event — pass or fail — writes one immutable record containing the SHA-256 payload hash, the `schema_version`, a UTC timestamp, the categorized error list, and the routing decision. Persist to an append-only log. During a compliance audit or malpractice defense, this record proves the firm exercised reasonable care in verifying docketing data before calculating deadlines. Never log raw payloads containing confidential applicant information; store the hash and redacted field paths only.

## Edge Cases & Failure Modes

- **Schema deprecation without notice.** Offices change response structures silently. If the incoming `schema_version` field is absent or unrecognized, fail with `SCHEMA_VERSION_MISMATCH` (`CRITICAL`) rather than validating against a guessed schema. Run parallel validation against the previous stable revision during a defined transition window to catch edge cases without disrupting production.
- **Relaxed-schema sources.** When relying on the [EPO Register Headless Browser Fallback](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/epo-register-headless-browser-fallback/) or the [OCR for Legacy Patent Documents](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/ocr-for-legacy-patent-documents/) sidecar for jurisdictions or archives with no structured API, load a relaxed schema variant that flags missing metadata as `INFO` instead of blocking ingestion — but keep filing-date and priority-claim fields `CRITICAL` regardless of source.
- **Partial batch failure.** A batch fetch that yields 400 valid and 3 malformed records must admit the 400 and quarantine the 3, never reject the batch wholesale. Validation is per-record and errors are isolated.
- **XXE and entity expansion.** Malicious or malformed XML can trigger external-entity resolution or billion-laughs expansion. The parser disables network access and entity resolution; treat any parser exception as `CRITICAL`.
- **Duplicate application numbers.** A `DUPLICATE_APPLICATION_NUMBER` is `WARNING`, not `CRITICAL` — continuations and divisionals legitimately share lineage — but it must be surfaced for paralegal confirmation rather than silently deduplicated.
- **Unmapped schema paths.** A structural error on a path not in `TIER_RULES` defaults to `WARNING`, never `INFO` — an unknown defect is never allowed to auto-pass into the ledger.

## Verification & Regression Testing

Treat schemas and tier rules as code. Every schema revision and every tier-rule change ships with tests that assert against fixtures captured from real office responses (redacted). Contract tests run against historical *and* live payloads before a new schema version is promoted.

```python
import pytest


@pytest.fixture
def validator() -> DocketSchemaValidator:
    schema = {
        "type": "object",
        "required": ["application_number", "filing_date"],
        "properties": {
            "application_number": {"type": "string", "pattern": r"^\d{2}/\d{6}$"},
            "filing_date": {"type": "string", "format": "date"},
        },
    }
    return DocketSchemaValidator(json_schema=schema)


def test_missing_filing_date_is_critical(validator: DocketSchemaValidator) -> None:
    result = validator.validate_json({"application_number": "17/123456"})
    assert result.is_valid is False
    assert result.tier is ErrorTier.CRITICAL


def test_valid_payload_admits(validator: DocketSchemaValidator) -> None:
    result = validator.validate_json(
        {"application_number": "17/123456", "filing_date": "2024-03-01"}
    )
    assert result.is_valid is True
    assert result.tier is None


def test_envelope_is_utc_and_routes_by_tier(validator: DocketSchemaValidator) -> None:
    result = validator.validate_json({"application_number": "17/123456"})
    env = build_envelope(result, schema_version="uspto-patent-center-2024.2")
    assert env.validated_at.tzinfo is not None
    assert env.routing_decision == "quarantine"


def test_idempotent_hash_is_stable(validator: DocketSchemaValidator) -> None:
    payload = {"application_number": "17/123456", "filing_date": "2024-03-01"}
    a = validator.validate_json(payload).payload_hash
    b = validator.validate_json(dict(payload)).payload_hash
    assert a == b  # same bytes -> same hash -> one audit record
```

A regression corpus of known-bad payloads (each tagged with its expected tier) is the single best defense against a schema change that accidentally reclassifies a `CRITICAL` defect as ingestible.

## Operational Action Summary

**Operational Action:** Store JSON schemas and XSD files in a dedicated repository with semantic versioning; pin the exact `schema_version` in every adapter and reject any payload whose declared version is unknown rather than validating against a guess.

**Operational Action:** Run contract tests against a redacted corpus of historical and live office responses in CI before promoting any schema revision, and gate promotion behind review by patent counsel under the [Security & Access Control Boundaries](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/) model.

**Operational Action:** Tag each schema version with its regulatory citation (`37 CFR 1.14`, `EPC Rule 143`, `PCT Rule 47`), log every validation event to append-only storage with the payload hash and routing decision, and deploy new versions with a parallel-validation transition window so edge cases surface before the legacy schema is retired.

## Frequently Asked Questions

<details>
<summary>What is the difference between a CRITICAL and a WARNING validation error?</summary>
<div class="details-body">
A <code>CRITICAL</code> error is a structural or compliance blocker — a missing filing date, an invalid priority-claim format, or a schema-version mismatch — and it halts ingestion so no deadline is calculated until it is resolved. A <code>WARNING</code> is a semantic ambiguity such as a mismatched applicant name or a duplicate application number: the record is ingested with a provisional flag and queued for paralegal review within 24 hours. The tier, not the raw message, drives routing.
</div>
</details>

<details>
<summary>Should schema validation ever correct a bad value automatically?</summary>
<div class="details-body">
No. The gate may normalize representation (whitespace, unicode, encoding) but must never mutate a substantive value or coerce a type in a way that changes meaning. The moment validation "fixes" a suspect filing date it becomes an unauditable source of truth, and a reviewer can no longer separate what the office returned from what the pipeline inferred. Suspect values are quarantined for a human, not repaired.
</div>
</details>

<details>
<summary>How do I handle a patent office that changes its response format without notice?</summary>
<div class="details-body">
Treat schema drift as a compliance event. If the incoming <code>schema_version</code> is absent or unrecognized, fail the payload with <code>SCHEMA_VERSION_MISMATCH</code> rather than validating against a guessed schema. Deploy the new pinned schema version, then run it in parallel with the previous stable revision for a defined transition window so edge cases surface before the legacy schema is retired.
</div>
</details>

<details>
<summary>Why store only a hash instead of the raw payload in the audit log?</summary>
<div class="details-body">
Unpublished application data acquired under 37 CFR § 1.14 and pre-publication PCT data are confidential and must not sit in logs in the clear. A SHA-256 hash of the raw bytes proves chain of custody — a reviewer can confirm the stored decision was derived from exactly those bytes — without exposing applicant content. Field paths are recorded redacted, and raw payloads live only in a WORM-compliant quarantine tier with restricted access.
</div>
</details>

<details>
<summary>How should validation behave for OCR or headless-browser sources with incomplete metadata?</summary>
<div class="details-body">
Load a relaxed schema variant for those sources that flags missing enrichment fields (abstract, drawings, title) as <code>INFO</code> so ingestion is not blocked. Statutorily load-bearing fields — filing date and priority claim — stay <code>CRITICAL</code> regardless of source, and OCR extractions carry an explicit confidence score so low-confidence records are quarantined rather than trusted.
</div>
</details>

## Related

- [Patent Office Portal Sync & Data Ingestion](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/) — the acquisition pipeline this gate sits inside, and the provenance contract every payload must satisfy.
- [Validating XML Patent Filings Against XSD Schemas](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/validating-xml-patent-filings-against-xsd-schemas/) — the detailed XSD parsing, namespace-drift, and recovery rules behind Step 3.
- [USPTO Patent Center Web Scraping](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/uspto-patent-center-web-scraping/) — the US acquisition adapter whose payloads feed this gate.
- [EPO Register Headless Browser Fallback](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/epo-register-headless-browser-fallback/) — a relaxed-schema source that flags missing metadata as `INFO`.
- [Automated Deadline Calculation & Rule Engines](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/) — the consumer that only ever reads validated base dates from the ledger.

↑ Back to [Patent Office Portal Sync & Data Ingestion](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/)

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to validate and categorize patent office payloads for IP docketing",
  "description": "Build a stateless, audit-grade validation gate that pins jurisdiction schemas, categorizes failures into a three-tier taxonomy, and routes each record to admit, quarantine, or enrich.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Pre-normalize the raw payload", "text": "Apply NFC unicode folding and strip control characters before schema validation so representation noise does not trigger false-positive CRITICAL errors, without altering substantive values."},
    {"@type": "HowToStep", "position": 2, "name": "Define the three-tier error taxonomy", "text": "Map each schema path to CRITICAL, WARNING, or INFO by docketing impact and statutory risk, and attach a routing and SLA policy to each tier."},
    {"@type": "HowToStep", "position": 3, "name": "Run structural validation", "text": "Validate JSON payloads with a draft-2020-12 jsonschema validator and XML filings against a pinned XSD with recover=False, collecting all errors and inheriting the highest-severity tier."},
    {"@type": "HowToStep", "position": 4, "name": "Run semantic validation", "text": "Check schema-valid payloads for logical defects such as future filing dates or failing application-number check digits and escalate or downgrade the tier accordingly."},
    {"@type": "HowToStep", "position": 5, "name": "Emit a typed envelope and audit record", "text": "Return a Pydantic ValidationEnvelope with a UTC timestamp, SHA-256 payload hash, and routing decision, and write one immutable audit entry per validation event."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "What is the difference between a CRITICAL and a WARNING validation error?", "acceptedAnswer": {"@type": "Answer", "text": "A CRITICAL error is a structural or compliance blocker such as a missing filing date, invalid priority-claim format, or schema-version mismatch, and it halts ingestion so no deadline is calculated until resolved. A WARNING is a semantic ambiguity such as a mismatched applicant name or duplicate application number: the record is ingested with a provisional flag and queued for paralegal review within 24 hours."}},
    {"@type": "Question", "name": "Should schema validation ever correct a bad value automatically?", "acceptedAnswer": {"@type": "Answer", "text": "No. The gate may normalize representation such as whitespace and encoding but must never mutate a substantive value or coerce a type in a way that changes meaning, because that would make validation an unauditable source of truth. Suspect values are quarantined for human review, not repaired."}},
    {"@type": "Question", "name": "How do I handle a patent office that changes its response format without notice?", "acceptedAnswer": {"@type": "Answer", "text": "Treat schema drift as a compliance event. If the incoming schema_version is absent or unrecognized, fail with SCHEMA_VERSION_MISMATCH rather than validating against a guess. Deploy the new pinned schema version and run it in parallel with the previous stable revision for a defined transition window so edge cases surface before the legacy schema is retired."}},
    {"@type": "Question", "name": "Why store only a hash instead of the raw payload in the audit log?", "acceptedAnswer": {"@type": "Answer", "text": "Unpublished application data under 37 CFR 1.14 and pre-publication PCT data are confidential and must not sit in logs in the clear. A SHA-256 hash of the raw bytes proves chain of custody without exposing applicant content; field paths are recorded redacted and raw payloads live only in a WORM-compliant quarantine tier with restricted access."}},
    {"@type": "Question", "name": "How should validation behave for OCR or headless-browser sources with incomplete metadata?", "acceptedAnswer": {"@type": "Answer", "text": "Load a relaxed schema variant that flags missing enrichment fields such as abstract, drawings, and title as INFO so ingestion is not blocked, while keeping filing date and priority claim CRITICAL regardless of source. OCR extractions carry an explicit confidence score so low-confidence records are quarantined rather than trusted."}}
  ]
}
</script>
