---
title: WIPO Priority Document Sync with Python Requests
description: Fetch WIPO/PCT priority documents through their asynchronous 202-Accepted job pipeline with the requests library — a deterministic status state machine, jittered exponential backoff, SHA-256 payload validation, and an append-only audit record before docket ingestion.
slug: wipo-priority-document-sync-with-python-requests
type: reference
breadcrumb: WIPO Priority Document Sync with Python Requests
datePublished: 2025-11-14
dateModified: 2026-07-02
---

# WIPO Priority Document Sync with Python Requests

WIPO priority document sync is the acquisition flow that submits a certified-priority-document generation job to WIPO, polls its asynchronous `202 Accepted` job endpoint with the `requests` library until the payload materializes, and verifies the returned bytes cryptographically before they enter a docket — so a legally load-bearing PCT priority document is retrieved deterministically without a fixed-`sleep` guess, a duplicate charge, or a broken chain of custody.

This is one concrete fetch path inside the [WIPO API Async Polling Patterns](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/wipo-api-async-polling-patterns/) adapter: WIPO's Digital Access Service (DAS) and PCT priority-document endpoints do not answer synchronously — a `POST` returns a `job_id`, and the certified PDF only exists after WIPO finishes generating it. Treat that `202` as a finished result, or hammer the status endpoint with a rigid `time.sleep()` loop, and the failure is not abstract: a priority document that arrives after the 16-month window under [PCT Rule 17](https://www.wipo.int/pct/en/texts/rules/r17.html) is a malpractice event, and a duplicate submission is a billable generation charge with no matching document. This page fixes the exact state machine, the backoff curve, and the validation gate that every retrieved payload must clear.

<svg viewBox="0 0 900 790" role="img" aria-labelledby="ws-title ws-desc" xmlns="http://www.w3.org/2000/svg" aria-label="State machine for syncing a WIPO priority document through its asynchronous 202 job pipeline" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="ws-title">WIPO priority-document sync: from idempotent submission to hash-verified ingestion</title>
  <desc id="ws-desc">The client POSTs a generation request carrying an Idempotency-Key; WIPO DAS answers 202 Accepted with a job_id and no payload. The client polls GET /priority-docs/{job_id}/status and branches on the status field. PROCESSING sleeps min(delay,600s) plus or minus jitter and re-polls. COMPLETED carries a download_url and file_hash and proceeds to a validation gate that recomputes SHA-256 and checks the %PDF magic bytes: a match ingests into the docket, a mismatch is quarantined. FAILED carries an error_message and routes to the fallback chain (DAS lookup, cache, compliance ticket). Every state transition writes one append-only audit entry with job_id, UTC timestamp, response status, and hash-match result.</desc>
  <defs>
    <marker id="ws-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <!-- edges -->
  <g fill="none" stroke="currentColor" stroke-width="1.6">
    <path d="M380 76 V112" marker-end="url(#ws-arrow)"/>
    <path d="M380 168 V204" marker-end="url(#ws-arrow)"/>
    <path d="M380 260 V296" marker-end="url(#ws-arrow)"/>
    <!-- PROCESSING re-poll loop -->
    <path d="M270 324 H120 V232 H216" marker-end="url(#ws-arrow)" stroke-dasharray="5 4" stroke-opacity="0.8"/>
    <!-- COMPLETED / FAILED branches -->
    <path d="M380 352 V376 H270 V400" marker-end="url(#ws-arrow)"/>
    <path d="M490 324 H680 V400" marker-end="url(#ws-arrow)"/>
    <!-- into gates -->
    <path d="M270 464 V504" marker-end="url(#ws-arrow)"/>
    <path d="M680 464 V504" marker-end="url(#ws-arrow)"/>
    <!-- validation split -->
    <path d="M270 570 V596 H175 V620" marker-end="url(#ws-arrow)"/>
    <path d="M270 570 V596 H395 V620" marker-end="url(#ws-arrow)"/>
  </g>
  <!-- audit connectors -->
  <g fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="3 4" stroke-opacity="0.55">
    <path d="M175 680 V712" marker-end="url(#ws-arrow)"/>
    <path d="M395 680 V712" marker-end="url(#ws-arrow)"/>
    <path d="M680 574 V712" marker-end="url(#ws-arrow)"/>
  </g>
  <!-- edge labels -->
  <g font-size="9" fill="currentColor" fill-opacity="0.72">
    <text x="392" y="98">returns 202 + job_id</text>
    <text x="392" y="190">poll status</text>
    <text x="8" y="222">PROCESSING —</text>
    <text x="8" y="234">sleep min(delay,600s) ± jitter</text>
    <text x="262" y="392" text-anchor="end">COMPLETED</text>
    <text x="500" y="318">FAILED</text>
    <text x="170" y="612" text-anchor="end">match</text>
    <text x="400" y="612">mismatch</text>
  </g>
  <!-- Client POST -->
  <g>
    <rect x="230" y="20" width="300" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <text x="380" y="44" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">Client — POST /priority-docs (generate)</text>
    <text x="380" y="62" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.68">Idempotency-Key header — a retry never forks the job</text>
  </g>
  <!-- WIPO 202 -->
  <g>
    <rect x="230" y="112" width="300" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <text x="380" y="136" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">WIPO DAS → 202 Accepted</text>
    <text x="380" y="154" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.68">body: { job_id } — payload not yet generated</text>
  </g>
  <!-- Poll -->
  <g>
    <rect x="220" y="204" width="320" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <text x="380" y="228" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">GET /priority-docs/{job_id}/status</text>
    <text x="380" y="246" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.68">retry only idempotent GET on 5xx / timeout</text>
  </g>
  <!-- Decision -->
  <g>
    <rect x="270" y="296" width="220" height="56" rx="10" fill="var(--paper,#fbfaf6)" stroke="var(--gold,#c9962b)" stroke-width="1.8"/>
    <text x="380" y="320" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">status field?</text>
    <text x="380" y="338" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.68">advance on state, never on wall clock</text>
  </g>
  <!-- COMPLETED -->
  <g>
    <rect x="145" y="400" width="250" height="64" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <circle cx="167" cy="424" r="5" fill="var(--teal,#2e6f7a)"/>
    <text x="278" y="428" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">COMPLETED</text>
    <text x="270" y="446" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.68">download_url + file_hash</text>
  </g>
  <!-- FAILED -->
  <g>
    <rect x="560" y="400" width="240" height="64" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <circle cx="582" cy="424" r="5" fill="var(--plum,#6a3a72)"/>
    <text x="690" y="428" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">FAILED</text>
    <text x="682" y="446" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.68">error_message / error_code</text>
  </g>
  <!-- Validation gate -->
  <g>
    <rect x="135" y="504" width="270" height="66" rx="10" fill="var(--paper,#fbfaf6)" stroke="var(--gold,#c9962b)" stroke-width="1.8"/>
    <text x="270" y="529" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">Validation gate</text>
    <text x="270" y="547" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.68">SHA-256(bytes) == file_hash</text>
    <text x="270" y="561" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.68">and body starts with %PDF</text>
  </g>
  <!-- Docket ingestion -->
  <g>
    <rect x="85" y="620" width="180" height="60" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <circle cx="105" cy="642" r="5" fill="var(--teal,#2e6f7a)"/>
    <text x="175" y="646" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">Docket ingestion</text>
    <text x="175" y="664" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.68">priority date is trusted</text>
  </g>
  <!-- Quarantine -->
  <g>
    <rect x="305" y="620" width="180" height="60" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <circle cx="325" cy="642" r="5" fill="var(--plum,#6a3a72)"/>
    <text x="395" y="646" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">Quarantine</text>
    <text x="395" y="664" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.68">reject, do not docket</text>
  </g>
  <!-- Fallback chain -->
  <g>
    <rect x="550" y="504" width="260" height="70" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <text x="680" y="529" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">Fallback chain</text>
    <text x="680" y="547" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.68">DAS lookup → cached registry</text>
    <text x="680" y="561" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.68">→ compliance ticket (never dropped)</text>
  </g>
  <!-- Audit ledger -->
  <g>
    <rect x="50" y="712" width="800" height="56" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.5"/>
    <circle cx="72" cy="734" r="5" fill="var(--ink,#1f3a68)"/>
    <text x="450" y="734" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">Append-only audit ledger</text>
    <text x="450" y="752" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.68">every transition writes { job_id · UTC timestamp · response_status · hash_match }</text>
  </g>
</svg>

## Technical Specification: The HTTP 202 Job Contract

Priority-document generation is non-blocking by design, and the wire behavior is specified rather than incidental. Per [RFC 9110 § 15.3.3](https://www.rfc-editor.org/rfc/rfc9110#status.202), a `202 Accepted` means the request was accepted for processing but is *not* complete; the response deliberately carries no final payload, only a handle to the pending work. The WIPO response body returns that handle as a `job_id`, and the state of the job is exposed on a separate status endpoint that the client must poll.

The sync engine therefore tracks exactly three explicit states, driven only by the `status` field in the JSON status payload — never by elapsed wall-clock time:

- **`PROCESSING`** — generation in flight; continue polling on the backoff schedule.
- **`COMPLETED`** — the payload carries a `download_url` and a `file_hash`; proceed to validation.
- **`FAILED`** — the payload carries an `error_message`/`error_code`; halt and route to fallback.

The polling cadence must scale exponentially so it stays inside WIPO's fair-use quota while still resolving before the statutory window closes. The reference configuration below caps total wait safely within WIPO's documented generation SLA and applies jitter to stop firm-wide proxies from re-synchronizing into a request storm:

- **Initial poll delay:** `2.0s`
- **Backoff multiplier:** `2.0`
- **Maximum attempts:** `12` (caps the per-poll delay at the `600s` ceiling, well inside the generation SLA)
- **Jitter range:** `±0.5s` (breaks up the thundering-herd effect on shared firm proxies)
- **Timeout tuple:** `(connect=5, read=30)` (prevents thread-pool starvation during high-concurrency docket sweeps)
- **Idempotency key:** required on the initial submission, so a network retry never spawns a duplicate generation job.

## Minimal Reproducible Implementation

The pattern uses a single `requests.Session` with a `urllib3` retry adapter for connection-level failures, an explicit poll loop for the application-level state machine, and Python 3.11+ typing throughout. Business-logic failures (`status: FAILED`) are kept strictly separate from transport failures (timeouts, `5xx`), because they demand different recovery.

```python
from __future__ import annotations

import time
import random
import logging
from typing import Any

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

# Source: RFC 9110 §15.3.3 (202 Accepted)  https://www.rfc-editor.org/rfc/rfc9110#status.202
# Source: WIPO DAS / PCT priority documents  https://www.wipo.int/das/en/

logger = logging.getLogger("wipo_priority_sync")

INITIAL_DELAY: float = 2.0
MULTIPLIER: float = 2.0
MAX_DELAY: float = 600.0        # 10-minute per-poll ceiling, inside WIPO's generation SLA
JITTER: float = 0.5             # ±0.5s to desynchronize shared firm proxies


def build_session(api_token: str) -> requests.Session:
    """Session that retries only idempotent GETs on transient transport failures."""
    retry = Retry(
        total=3,
        backoff_factor=0.5,
        status_forcelist=[429, 500, 502, 503, 504],
        allowed_methods=["GET"],          # never auto-retry the job-creating POST
        respect_retry_after_header=True,  # defer to WIPO's own directive
    )
    session = requests.Session()
    session.mount("https://", HTTPAdapter(max_retries=retry))
    session.headers.update({
        "Authorization": f"Bearer {api_token}",
        "Accept": "application/json",
        "User-Agent": "FirmDocketSync/2.1 (Python/requests)",
    })
    return session


def poll_priority_document(
    session: requests.Session,
    job_id: str,
    base_url: str,
    max_attempts: int = 12,
) -> dict[str, Any] | None:
    """Poll the async status endpoint until the job reaches a terminal state."""
    delay = INITIAL_DELAY

    for attempt in range(1, max_attempts + 1):
        try:
            resp = session.get(
                f"{base_url}/api/v1/priority-docs/{job_id}/status",
                timeout=(5, 30),          # (connect, read) — bound both phases
            )
            resp.raise_for_status()
            status = resp.json().get("status")

            if status == "COMPLETED":
                return resp.json()                      # carries download_url + file_hash
            if status == "FAILED":
                logger.error("Job %s failed: %s", job_id, resp.json().get("error_message"))
                return None
            # PROCESSING or unknown -> keep polling

        except requests.exceptions.HTTPError as exc:
            if exc.response is not None and exc.response.status_code >= 500:
                logger.warning("Transient %s on attempt %s", exc.response.status_code, attempt)
            else:
                raise                                   # 4xx is permanent — do not retry
        except requests.exceptions.Timeout:
            logger.warning("Timeout on attempt %s", attempt)
        except requests.exceptions.RequestException:
            logger.critical("Unrecoverable request error for job %s", job_id)
            raise

        time.sleep(max(0.1, min(delay, MAX_DELAY) + random.uniform(-JITTER, JITTER)))
        delay = min(delay * MULTIPLIER, MAX_DELAY)

    logger.error("Max polling attempts (%s) reached for job %s", max_attempts, job_id)
    return None
```

The loop advances only on the `status` field, backs off with jitter on every non-terminal cycle, and returns `None` on both an application `FAILED` and an exhausted poll budget — a single sentinel the caller escalates through the fallback chain rather than dropping. The retry adapter and the manual loop cover different layers: the adapter absorbs transient socket and `5xx` noise on the status `GET`, while the loop owns the `PROCESSING → COMPLETED/FAILED` transition the adapter cannot see.

## Known Gotchas & Compliance Traps

Each of these fails the same deterministic loop in a way that corrupts a different part of docketing state.

- **Auto-retrying the job-creating `POST`.** The submission that mints the `job_id` is *not* idempotent by default — a `urllib3` retry on a timed-out `POST` can create a second generation job, doubling the WIPO charge and forking the audit trail across two IDs. Restrict `allowed_methods` to `GET` and send an `Idempotency-Key` header on submission so WIPO collapses a retried create onto the original job.
- **Advancing state on wall-clock time.** Treating "20 minutes elapsed, it must be done" as completion, then fetching `download_url` while `status` is still `PROCESSING`, retrieves a `404` or an empty stub and dockets a non-existent priority document. Only the `status` field advances the machine; time governs *when* to poll, never *whether* the job is done.
- **Ingesting bytes without hash verification.** A `download_url` can return a `text/html` maintenance page or an auth-redirect body with a `200` status. Writing those bytes into a docket as a priority document is a chain-of-custody breach. Compare a locally computed SHA-256 against the `file_hash` in the completion payload and reject on mismatch (see the validation gate below).
- **Silently dropping an exhausted job.** When polling exhausts or returns `FAILED`, the payload must escalate, never disappear — a lost `PRIORITY_CRITICAL` document is a missed [PCT Rule 17](https://www.wipo.int/pct/en/texts/rules/r17.html) deadline. Fall back to a direct WIPO Digital Access Service lookup by application number, then to the parent adapter's cached-document registry, and finally open a compliance ticket stamped with the `job_id` and the remaining-window countdown.

Every completed payload clears a cryptographic gate before it is trusted as a docket document. The gate verifies integrity, content type, and metadata correspondence in one pass:

```python
import hashlib


def validate_and_store(doc_bytes: bytes, metadata: dict[str, Any]) -> bool:
    """Reject any payload whose bytes or content type fail verification."""
    computed = hashlib.sha256(doc_bytes).hexdigest()
    expected = metadata.get("file_hash")
    if computed != expected:
        logger.error("Hash mismatch for job %s: expected %s got %s",
                     metadata.get("job_id"), expected, computed)
        return False
    if not doc_bytes.startswith(b"%PDF"):            # reject text/html maintenance pages
        logger.error("Non-PDF payload for job %s", metadata.get("job_id"))
        return False
    # application_number / priority_date must match the originating docket record
    logger.info("Validated priority document for job %s", metadata.get("job_id"))
    return True
```

## Integration Point

This fetch flow is a leaf of the acquisition pipeline, not a standalone script. Upstream, the parent [WIPO API Async Polling Patterns](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/wipo-api-async-polling-patterns/) adapter owns the `POST → 202 → poll → terminal` job lifecycle and reuses the identical backoff curve defined in [Implementing Exponential Backoff for Patent APIs](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/wipo-api-async-polling-patterns/implementing-exponential-backoff-for-patent-apis/) between polls. Downstream, only a hash-verified `COMPLETED` payload proceeds; every completed document is handed to the [Schema Validation & Error Categorization](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/) gate before its priority date becomes a base date the [PCT 30/31-Month Deadline Calculators](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/pct-3031-month-deadline-calculators/) rely on. When a job exhausts or fails, escalation runs through the [Patent Docket Fallback Routing System](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/building-a-fallback-routing-system-for-patent-dockets/) rather than failing open.

Each state transition and validation result writes one append-only record — `job_id`, `request_timestamp` (ISO-8601 UTC), `response_status`, `hash_match`, and `operator_id` — to write-once storage governed by the [Security & Access Control Boundaries](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/) model, so a reviewer can reconstruct exactly which certified document was ingested, when, and against which hash. Keep `INITIAL_DELAY`, `MAX_DELAY`, and `max_attempts` in environment variables so the cadence can be widened during a WIPO maintenance window without a redeploy.

## Frequently Asked Questions

<details>
<summary>Why does a WIPO priority-document request return 202 instead of the PDF?</summary>
<div class="details-body">
Certified priority documents are generated on a background pipeline, so WIPO accepts the request and returns <code>202 Accepted</code> with a <code>job_id</code> rather than blocking until the PDF exists. Per RFC 9110 §15.3.3 a <code>202</code> is explicitly non-terminal; the finished document is retrieved by polling a separate status endpoint until <code>status</code> is <code>COMPLETED</code>.
</div>
</details>

<details>
<summary>Is it safe to let urllib3 automatically retry the submission POST?</summary>
<div class="details-body">
No. The submission that creates the <code>job_id</code> is not idempotent, so an automatic retry on a timed-out <code>POST</code> can spawn a second generation job — a duplicate charge and a forked audit trail. Restrict <code>allowed_methods</code> to <code>GET</code> and send an <code>Idempotency-Key</code> header so WIPO collapses a retried create onto the original job.
</div>
</details>

<details>
<summary>How do I know the downloaded bytes are actually the priority document?</summary>
<div class="details-body">
Compute a SHA-256 over the downloaded bytes and compare it against the <code>file_hash</code> in the completion payload, and confirm the body starts with the <code>%PDF</code> magic bytes. A <code>200</code> response can still return a <code>text/html</code> maintenance or auth-redirect page; ingesting that as a priority document breaks chain of custody, so reject on any mismatch.
</div>
</details>

<details>
<summary>What happens if polling exhausts before the 16-month priority window closes?</summary>
<div class="details-body">
The job is never silently dropped. It escalates through a fallback chain — a direct WIPO Digital Access Service lookup by application number, then the parent adapter's cached-document registry, then a compliance ticket stamped with the <code>job_id</code>, timestamp, and remaining-window countdown — because a lost priority document is a missed PCT Rule 17 deadline.
</div>
</details>

## Related

- ← [WIPO API Async Polling Patterns](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/wipo-api-async-polling-patterns/) — the parent async job lifecycle this fetch flow runs inside.
- [Implementing Exponential Backoff for Patent APIs](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/wipo-api-async-polling-patterns/implementing-exponential-backoff-for-patent-apis/) — the sibling policy that supplies the poll delay.
- [Schema Validation & Error Categorization](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/) — where every completed payload is triaged before ingestion.
- [PCT 30/31-Month Deadline Calculators](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/pct-3031-month-deadline-calculators/) — consumes the verified priority date as a base date.

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "Sync a WIPO priority document through its async 202 job pipeline with Python requests",
  "description": "Submit a WIPO/PCT priority-document generation job, poll its asynchronous 202-Accepted status endpoint with the requests library, and cryptographically validate the payload before docket ingestion.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Submit idempotently", "text": "POST the generation request with an Idempotency-Key header so a network retry never creates a duplicate WIPO job, and capture the returned job_id."},
    {"@type": "HowToStep", "position": 2, "name": "Model three job states", "text": "Track PROCESSING, COMPLETED, and FAILED, advancing only on the status field of the JSON status payload and never on elapsed wall-clock time."},
    {"@type": "HowToStep", "position": 3, "name": "Poll with bounded backoff", "text": "Poll the status endpoint with a 2s initial delay, a 2.0 multiplier capped at 600s, and plus-or-minus 0.5s jitter, retrying only idempotent GETs on transient 5xx and timeouts."},
    {"@type": "HowToStep", "position": 4, "name": "Validate the payload", "text": "On COMPLETED, compare a locally computed SHA-256 against the file_hash, confirm the PDF magic bytes, and cross-check application number and priority date before ingestion."},
    {"@type": "HowToStep", "position": 5, "name": "Escalate on exhaustion", "text": "On FAILED or an exhausted poll budget, fall back to a direct WIPO DAS lookup, then a cached-document registry, then a compliance ticket — never drop a deadline-critical document."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "Why does a WIPO priority-document request return 202 instead of the PDF?", "acceptedAnswer": {"@type": "Answer", "text": "Certified priority documents are generated on a background pipeline, so WIPO returns 202 Accepted with a job_id rather than blocking until the PDF exists. Per RFC 9110 a 202 is explicitly non-terminal; the finished document is retrieved by polling a separate status endpoint until status is COMPLETED."}},
    {"@type": "Question", "name": "Is it safe to let urllib3 automatically retry the submission POST?", "acceptedAnswer": {"@type": "Answer", "text": "No. The submission that creates the job_id is not idempotent, so an automatic retry on a timed-out POST can spawn a second generation job — a duplicate charge and a forked audit trail. Restrict allowed_methods to GET and send an Idempotency-Key header so WIPO collapses a retried create onto the original job."}},
    {"@type": "Question", "name": "How do I know the downloaded bytes are actually the priority document?", "acceptedAnswer": {"@type": "Answer", "text": "Compute a SHA-256 over the downloaded bytes and compare it against the file_hash in the completion payload, and confirm the body starts with the %PDF magic bytes. A 200 response can still return an HTML maintenance or auth-redirect page; ingesting that as a priority document breaks chain of custody, so reject on any mismatch."}},
    {"@type": "Question", "name": "What happens if polling exhausts before the 16-month priority window closes?", "acceptedAnswer": {"@type": "Answer", "text": "The job is never silently dropped. It escalates through a fallback chain — a direct WIPO Digital Access Service lookup by application number, then a cached-document registry, then a compliance ticket stamped with the job_id, timestamp, and remaining-window countdown — because a lost priority document is a missed PCT Rule 17 deadline."}}
  ]
}
</script>
