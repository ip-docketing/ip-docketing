# Validating XML Patent Filings Against XSD Schemas

Validating XML patent filings against XSD schemas is the compliance gate that confirms every USPTO, EPO, or WIPO payload structurally conforms to its published XML Schema Definition before any priority date, response window, or fee trigger is extracted from it. It is the first deterministic checkpoint in the broader [Patent Office Portal Sync & Data Ingestion](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/) pipeline: if a payload fails its schema, no downstream XPath traversal or date parsing is permitted to run against it.

When ingestion bypasses strict schema enforcement, silent structural deviations corrupt priority dates, response windows, and fee-calculation triggers before they ever reach the case-management database. This page defines the exact validation call, the severity routing it feeds, and the failure modes unique to patent office XML.

## The governing specification: WIPO ST.96 and W3C XSD

Modern patent office XML is not ad-hoc. Filing and processing data across offices is standardised by [WIPO Standard ST.96](https://www.wipo.int/standards/en/st96/), the XML schema framework that defines the shared component library (common, patent, trademark, and design namespaces) used to represent IP data. The USPTO's Patent Center and Open Data interfaces expose ST.96-aligned XML through the office's Intellectual property Content and Exchange (ICE) dictionary, and the EPO's bulk and Register outputs map onto the same component set. Each office pins a specific ST.96 major/minor release, and each release ships its own set of `.xsd` files.

The schema files themselves obey the [W3C XML Schema Definition Language 1.1](https://www.w3.org/TR/xmlschema11-1/) specification, which governs element/attribute typing, `minOccurs`/`maxOccurs` cardinality, and namespace binding. Two consequences follow directly and drive everything below:

- **Version pinning is mandatory.** A payload valid under ST.96 V6_0 can be rejected by the V5_0 schema and vice versa. Your validator must resolve which office and which ST.96 release produced the document — the same discipline the [USPTO Data Schema Mapping](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/uspto-data-schema-mapping/) layer applies to field-level normalisation.
- **Namespace drift is the dominant silent failure.** Patent offices roll out incremental schema updates without formal deprecation notices. When a parser runs in lax or recovery mode, it silently discards `<xs:element>` nodes that violate the active definition, so a missing `pat:PriorityClaimBag`, a truncated correspondence-address block, or a malformed `com:Date` never surfaces as an error — it simply vanishes from the parsed tree.

## Minimal reproducible validator

The validator below uses `lxml` for schema-aware, non-blocking validation and maps raw parser diagnostics onto two severity tiers. The three security-relevant parser flags are the load-bearing part: `recover=False` forces a hard failure instead of dropping nodes, while `resolve_entities=False` and `no_network=True` block XML External Entity (XXE) attacks and remote schema fetches.

```python
import lxml.etree as ET
from datetime import datetime, timezone
from pathlib import Path


class PatentXSDValidator:
    """Strict XSD validator for USPTO/EPO/WIPO XML payloads (WIPO ST.96 aligned)."""

    # FATAL = structural corruption that must halt docketing; everything else warns.
    _FATAL_TYPES: frozenset[str] = frozenset({
        "SCHEMAV_ELEMENT_CONTENT",
        "SCHEMAV_CVC_ELT_REQUIRED",
        "SCHEMAV_CVC_TYPE_3_1_1",
    })

    def __init__(self, xsd_path: Path) -> None:
        # recover=False -> no silent node drops; resolve_entities/no_network -> no XXE.
        self.parser = ET.XMLParser(
            recover=False, resolve_entities=False, no_network=True
        )
        self.schema = ET.XMLSchema(ET.parse(str(xsd_path), parser=self.parser))

    def validate_payload(self, xml_bytes: bytes) -> tuple[bool, list[dict]]:
        now = datetime.now(timezone.utc).isoformat()
        try:
            doc = ET.fromstring(xml_bytes, parser=self.parser)
        except ET.XMLSyntaxError as exc:
            # Not even well-formed XML — the schema check is never reached.
            return False, [{
                "severity": "FATAL",
                "error_code": "XML_SYNTAX",
                "message": str(exc),
                "xpath": "/",
                "timestamp": now,
            }]

        if self.schema.validate(doc):
            return True, []

        violations: list[dict] = []
        for err in self.schema.error_log:
            severity = "FATAL" if err.type_name in self._FATAL_TYPES else "WARNING"
            violations.append({
                "severity": severity,
                "error_code": err.type_name,
                "message": err.message.strip(),
                "line": err.line,
                "column": err.column,
                "xpath": err.path,
                "timestamp": now,
            })
        return False, violations
```

The method returns a `(is_valid, violations)` tuple so callers can branch without inspecting exceptions. For the full diagnostic API — including `error_log` entry fields and streaming validation for large documents — consult the [lxml validation documentation](https://lxml.de/validation.html).

## Severity routing into the error taxonomy

Raw schema diagnostics are useless as a flat log; they must be normalised into a deterministic routing decision. The two tiers emitted above map directly onto the [Schema Validation & Error Categorization](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/) taxonomy:

- **FATAL** — immediate pipeline halt. Quarantine the payload, suppress all downstream extraction, and raise a compliance alert. Examples: a missing mandatory element (`pat:FilingDate`, `pat:ApplicationNumberText`) or a type mismatch that would break a date parser. Never auto-resolve a FATAL error; it represents an unverified data state that must be reviewed by a human.
- **WARNING** — conditional continuation permitted, but the deviation must be acknowledged explicitly in the audit log. Examples: a deprecated optional attribute or a minor namespace-prefix variation that does not change structural integrity.

<svg viewBox="0 0 980 520" role="img" aria-labelledby="valflow-title valflow-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="valflow-title">XSD validation severity-routing decision flow</title>
  <desc id="valflow-desc">A decision flow for one XML payload. Raw XML bytes are first tested for well-formedness: if parsing raises an XMLSyntaxError the payload is routed straight to a FATAL quarantine with error code XML_SYNTAX. If well-formed, the payload is run through schema.validate(): a valid result proceeds to downstream extraction, while an invalid result classifies every error_log entry — entries whose type is in the FATAL set trigger an immediate pipeline halt and quarantine, and all other entries become WARNING, allowing conditional continuation with an explicit audit-log acknowledgement. Every branch writes a SHA-256 hash-stamped entry into the append-only audit ledger before any downstream write.</desc>
  <defs>
    <marker id="val-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <text x="24" y="30" font-size="10.5" font-weight="700" letter-spacing="0.06em" fill="currentColor" fill-opacity="0.6">XSD VALIDATION &#8212; SEVERITY ROUTING FOR ONE PAYLOAD</text>
  <!-- start node -->
  <rect x="24" y="96" width="132" height="64" rx="12" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="90" y="124" text-anchor="middle" font-size="13.5" font-weight="600" fill="currentColor">Raw XML</text>
  <text x="90" y="142" text-anchor="middle" font-size="13.5" font-weight="600" fill="currentColor">bytes</text>
  <!-- diamond B: well-formed -->
  <path d="M280 78L357 128L280 178L203 128Z" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.6"/>
  <text x="280" y="124" text-anchor="middle" font-size="13" font-weight="600" fill="currentColor">Well-formed?</text>
  <text x="280" y="141" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">XMLSyntaxError</text>
  <!-- diamond C: schema valid -->
  <path d="M540 78L617 128L540 178L463 128Z" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.6"/>
  <text x="540" y="124" text-anchor="middle" font-size="13" font-weight="600" fill="currentColor">Schema valid?</text>
  <text x="540" y="141" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">schema.validate()</text>
  <!-- proceed node -->
  <rect x="800" y="96" width="156" height="64" rx="12" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <circle cx="828" cy="128" r="9" fill="var(--teal,#2e6f7a)"/>
  <path d="M824 128l3 3 5-6" fill="none" stroke="var(--paper,#fbfaf6)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="888" y="124" text-anchor="middle" font-size="13" font-weight="600" fill="currentColor">Proceed to</text>
  <text x="888" y="142" text-anchor="middle" font-size="13" font-weight="600" fill="currentColor">extraction</text>
  <!-- top spine arrows -->
  <g fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8">
    <path d="M156 128L203 128" marker-end="url(#val-arrow)"/>
    <path d="M357 128L463 128" marker-end="url(#val-arrow)"/>
    <path d="M617 128L800 128" marker-end="url(#val-arrow)"/>
  </g>
  <text x="410" y="120" text-anchor="middle" font-size="10" font-weight="600" fill="currentColor" fill-opacity="0.8">yes</text>
  <text x="708" y="120" text-anchor="middle" font-size="10" font-weight="600" fill="currentColor" fill-opacity="0.8">valid</text>
  <!-- B down (syntax error) -->
  <path d="M280 178L280 250" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8" marker-end="url(#val-arrow)"/>
  <text x="290" y="216" font-size="10" font-weight="600" fill="currentColor" fill-opacity="0.8">no</text>
  <!-- FATAL syntax box -->
  <rect x="200" y="250" width="160" height="66" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <rect x="200" y="250" width="6" height="66" rx="3" fill="var(--plum,#6a3a72)"/>
  <text x="284" y="278" text-anchor="middle" font-size="12.5" font-weight="700" fill="currentColor">FATAL quarantine</text>
  <text x="284" y="296" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">error_code XML_SYNTAX</text>
  <!-- C down (invalid) -->
  <path d="M540 178L540 224" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8" marker-end="url(#val-arrow)"/>
  <text x="550" y="204" font-size="10" font-weight="600" fill="currentColor" fill-opacity="0.8">invalid</text>
  <!-- classify box -->
  <rect x="440" y="224" width="200" height="52" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="540" y="247" text-anchor="middle" font-size="12.5" font-weight="600" fill="currentColor">Classify each error_log entry</text>
  <text x="540" y="264" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.72">err.type_name &#8712; _FATAL_TYPES?</text>
  <!-- classify split arrows -->
  <path d="M540 276L500 310 500 322" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.7" marker-end="url(#val-arrow)"/>
  <path d="M540 276L660 310 660 322" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.7" marker-end="url(#val-arrow)"/>
  <text x="470" y="303" text-anchor="middle" font-size="10" font-weight="600" fill="currentColor" fill-opacity="0.8">in set</text>
  <text x="690" y="303" text-anchor="middle" font-size="10" font-weight="600" fill="currentColor" fill-opacity="0.8">else</text>
  <!-- FATAL classified box -->
  <rect x="410" y="322" width="180" height="72" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <rect x="410" y="322" width="6" height="72" rx="3" fill="var(--plum,#6a3a72)"/>
  <text x="503" y="349" text-anchor="middle" font-size="12.5" font-weight="700" fill="currentColor">FATAL</text>
  <text x="503" y="367" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.8">halt pipeline</text>
  <text x="503" y="382" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.8">+ quarantine payload</text>
  <!-- WARNING box -->
  <rect x="610" y="322" width="180" height="72" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <rect x="610" y="322" width="6" height="72" rx="3" fill="var(--teal,#2e6f7a)"/>
  <text x="703" y="349" text-anchor="middle" font-size="12.5" font-weight="700" fill="currentColor">WARNING</text>
  <text x="703" y="367" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.8">continue extraction</text>
  <text x="703" y="382" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.8">+ audit-log ack</text>
  <!-- audit ledger bar -->
  <rect x="24" y="452" width="932" height="52" rx="10" fill="var(--ink,#1f3a68)"/>
  <text x="490" y="475" text-anchor="middle" font-size="13" font-weight="700" fill="var(--paper,#fbfaf6)">Append-only audit ledger</text>
  <text x="490" y="493" text-anchor="middle" font-size="10.5" fill="var(--paper,#fbfaf6)" fill-opacity="0.82">every branch writes a SHA-256 hash-stamped entry before any downstream write</text>
  <!-- dashed feeds into ledger -->
  <g fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="4 3">
    <path d="M284 316L284 452" marker-end="url(#val-arrow)"/>
    <path d="M503 394L503 452" marker-end="url(#val-arrow)"/>
    <path d="M703 394L703 452" marker-end="url(#val-arrow)"/>
    <path d="M888 160L888 452" marker-end="url(#val-arrow)"/>
  </g>
</svg>

## Known gotchas and compliance traps

1. **Recovery-mode silent truncation.** The single most damaging misconfiguration is instantiating the parser with `recover=True` (the default in some wrappers). The tree parses "successfully" with invalid nodes stripped, so a missing `pat:PriorityClaimBag` never raises — and the paralegal receives a docket with no priority claim and no error. Always pin `recover=False` at the ingestion boundary.
2. **`xsi:schemaLocation` is a hint, not a control.** `lxml` validates against the schema *you* load, not the one the document advertises. A payload can point at an old ST.96 release while your validator loads the current one; the mismatch surfaces as spurious cardinality errors. Resolve the office and schema version from provenance metadata before selecting the `.xsd`, never from an attribute inside the untrusted payload.
3. **XXE and entity-expansion (billion-laughs) attacks.** Patent XML is externally sourced and must be treated as untrusted input. Without `resolve_entities=False` and `no_network=True`, a crafted `<!ENTITY>` can exfiltrate local files or exhaust memory. These flags are non-negotiable for any payload that will touch a case-management system holding privileged client data.
4. **Large sequence listings blow the memory budget.** Biotech filings carry WIPO ST.26 sequence listings that can reach hundreds of megabytes; `ET.fromstring` loads the whole tree into memory. For those, switch to incremental validation with `ET.iterparse` and a schema validator, as covered in the [WIPO Sequence Listing Format Parsing Guide](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/wipo-patentscope-integration/wipo-sequence-listing-format-parsing-guide/).

## Operational fallback and audit preservation

When validation fails, the system executes a predefined recovery chain rather than propagating corrupted metadata into the docketing database:

1. **Immutable quarantine.** Persist the raw payload and the violation report to a WORM-compliant tier, and log the SHA-256 hash of the original bytes for chain-of-custody verification.
2. **XSD version rollback.** Re-validate against the previous stable ST.96 revision. If it passes, tag the record `LEGACY_SCHEMA`, flag it for namespace-drift monitoring, and let extraction proceed.
3. **Manual triage routing.** If both schema versions fail, route the payload to a dedicated review queue with pre-populated diagnostics and disable automated deadline calculation until an override is applied.
4. **Portal re-fetch.** For USPTO Patent Center or EPO Register payloads, trigger an asynchronous headless-browser re-fetch to bypass transient XML-generation bugs at the source, then re-validate against the current schema before proceeding.

Every validation event is serialised to a centralised audit ledger before any downstream write, with the payload hash, ST.96 version identifier, violation count, and routing decision. This gives defensible compliance during regulatory audits and deterministic replay for engineers.

## Integration point

This validator sits between acquisition and calculation. Upstream, it consumes raw bytes from the acquisition adapters described in [Patent Office Portal Sync & Data Ingestion](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/); its output feeds the tiered routing defined by [Schema Validation & Error Categorization](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/). The FATAL/WARNING decision determines whether the [USPTO Data Schema Mapping](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/uspto-data-schema-mapping/) layer is allowed to run field extraction at all — a FATAL payload is quarantined and never mapped. Latency from strict validation is negligible against the operational cost of a missed response deadline or an invalid fee calculation.

## Related

- [Schema Validation & Error Categorization](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/) — the three-tier error taxonomy and routing this validator emits into.
- [USPTO Data Schema Mapping](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/uspto-data-schema-mapping/) — field-level normalisation of validated ST.96 XML into canonical docket events.
- [WIPO Sequence Listing Format Parsing Guide](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/wipo-patentscope-integration/wipo-sequence-listing-format-parsing-guide/) — incremental parsing for oversized ST.26 sequence-listing payloads.

↑ Back to [Schema Validation & Error Categorization](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/)
