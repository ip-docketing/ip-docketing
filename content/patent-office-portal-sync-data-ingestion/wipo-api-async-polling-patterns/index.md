---
title: "WIPO API Async Polling Patterns"
description: "The asynchronous acquisition adapter for WIPO/PCT data in IP docketing — the 202-Accepted job lifecycle as an explicit state machine, adaptive jittered polling within fair-use quotas, UTC-normalized Pydantic contracts, idempotency keys, audit hashing, and regression tests against known job responses."
slug: wipo-api-async-polling-patterns
type: guide
breadcrumb: "WIPO API Async Polling Patterns"
datePublished: 2025-11-10
dateModified: 2026-07-02
---

# WIPO API Async Polling Patterns

Patent docketing runs on statutory deadlines where data latency is compliance exposure: a priority document that arrives a day late, or a national-phase anchor that is never materialized, is a malpractice event that surfaces months after the fact. The specific gap this page closes is that WIPO does not answer international-filing queries synchronously. Requests against PATENTSCOPE and the PCT data services are accepted for background processing and return an immediate `202 Accepted` with a `job_id`; the payload only becomes available after WIPO finishes generating it. A docketing engine that treats that `202` as terminal, or that hammers the status endpoint with a fixed `time.sleep()` loop, produces missed deadlines, duplicate generation charges, throttled credentials, and a fragmented audit trail. This page specifies how to model the asynchronous job lifecycle as an explicit state machine and poll it deterministically until a payload resolves.

This is the international acquisition adapter inside the [Patent Office Portal Sync & Data Ingestion](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/) pipeline. It treats WIPO as an eventually-consistent source, polls with bounded backoff until a job materializes, and hands every completed payload to the [Schema Validation & Error Categorization](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/) gate before it becomes a base date the [Automated Deadline Calculation & Rule Engines](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/) framework reads. Unlike the [USPTO Patent Center Web Scraping](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/uspto-patent-center-web-scraping/) adapter, which resolves near-real-time from DOM and structured endpoints, the WIPO path is inherently deferred and must track job state across many requests without ever losing a deadline-critical result.

<svg viewBox="0 0 960 560" role="img" aria-labelledby="wipo-fsm-title wipo-fsm-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="wipo-fsm-title">The WIPO asynchronous job lifecycle as an explicit state machine</title>
  <desc id="wipo-fsm-desc">A POST to the jobs endpoint returns 202 Accepted with a job_id. A central polling node repeatedly calls GET /jobs/{id}/status, validating the envelope and reading the state field; the non-terminal states QUEUED and PROCESSING loop back through an adaptive backoff-plus-jitter delay of 2 to 30 seconds with plus-or-minus 15 percent, bounded by a budget of twelve polls. On a terminal state the machine branches four ways: COMPLETED fetches the result_url, stamps provenance, and hands the payload to the schema validation gate that produces a base date; FAILED routes to structured error categorization and alerts ops; EXPIRED or CANCELLED routes to a paralegal quarantine queue; and NOT_FOUND or DOCUMENT_UNAVAILABLE routes to the EPO Register fallback adapter. Every state transition writes one append-only audit-ledger entry carrying a SHA-256 payload hash and a UTC timestamp, and raw pre-publication PCT content is never logged in the clear.</desc>
  <defs>
    <marker id="wipo-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <!-- self-loop label for non-terminal re-poll -->
  <path d="M624 48 C636 16 704 16 716 48" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5" marker-end="url(#wipo-arrow)"/>
  <text x="670" y="12" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.75">non-terminal → re-poll</text>
  <!-- intake: POST /jobs -->
  <g>
    <rect x="40" y="52" width="150" height="68" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <circle cx="60" cy="72" r="5" fill="var(--ink,#1f3a68)"/>
    <text x="115" y="86" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">POST /jobs</text>
    <text x="115" y="104" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.68">submit generation job</text>
  </g>
  <!-- 202 Accepted -->
  <g>
    <rect x="250" y="52" width="170" height="68" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <circle cx="270" cy="72" r="5" fill="var(--gold,#c9962b)"/>
    <text x="335" y="86" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">202 Accepted</text>
    <text x="335" y="104" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.68">emits job_id (not a result)</text>
  </g>
  <!-- central polling node -->
  <g>
    <rect x="560" y="48" width="220" height="80" rx="12" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.5"/>
    <circle cx="580" cy="68" r="5" fill="var(--teal,#2e6f7a)"/>
    <text x="670" y="76" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">GET /jobs/{id}/status</text>
    <text x="670" y="94" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.68">validate envelope → read state</text>
    <text x="670" y="110" text-anchor="middle" font-size="8.8" fill="currentColor" fill-opacity="0.68">backoff 2s→30s cap · ±15% jitter · max 12</text>
  </g>
  <!-- intake arrows -->
  <path d="M190 86 L246 86" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#wipo-arrow)"/>
  <path d="M420 86 L556 88" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#wipo-arrow)"/>
  <!-- routing bus from poll node -->
  <path d="M670 128 L670 168" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6"/>
  <path d="M123 170 L837 170" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="748" y="162" text-anchor="middle" font-size="9" font-weight="600" fill="currentColor" fill-opacity="0.8">terminal state → route</text>
  <path d="M123 170 L123 192" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#wipo-arrow)"/>
  <path d="M361 170 L361 192" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#wipo-arrow)"/>
  <path d="M599 170 L599 192" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#wipo-arrow)"/>
  <path d="M837 170 L837 192" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#wipo-arrow)"/>
  <!-- terminal state chips -->
  <g>
    <rect x="20" y="196" width="206" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <circle cx="40" cy="216" r="5" fill="var(--teal,#2e6f7a)"/>
    <text x="123" y="220" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">COMPLETED</text>
    <text x="123" y="238" text-anchor="middle" font-size="8.6" fill="currentColor" fill-opacity="0.68">terminal · payload ready</text>
  </g>
  <g>
    <rect x="258" y="196" width="206" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <circle cx="278" cy="216" r="5" fill="var(--danger,#b3452f)"/>
    <text x="361" y="220" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">FAILED</text>
    <text x="361" y="238" text-anchor="middle" font-size="8.6" fill="currentColor" fill-opacity="0.68">terminal · generation error</text>
  </g>
  <g>
    <rect x="496" y="196" width="206" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <circle cx="516" cy="216" r="5" fill="var(--gold,#c9962b)"/>
    <text x="599" y="213" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">EXPIRED / CANCELLED</text>
    <text x="599" y="231" text-anchor="middle" font-size="8.6" fill="currentColor" fill-opacity="0.68">terminal · aged out upstream</text>
  </g>
  <g>
    <rect x="734" y="196" width="206" height="56" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <circle cx="754" cy="216" r="5" fill="currentColor" fill-opacity="0.45"/>
    <text x="837" y="213" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">NOT_FOUND /</text>
    <text x="837" y="229" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">DOCUMENT_UNAVAILABLE</text>
    <text x="837" y="246" text-anchor="middle" font-size="8.6" fill="currentColor" fill-opacity="0.68">terminal · absent from API</text>
  </g>
  <!-- chip → outcome arrows -->
  <path d="M123 252 L123 300" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#wipo-arrow)"/>
  <path d="M361 252 L361 300" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#wipo-arrow)"/>
  <path d="M599 252 L599 300" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#wipo-arrow)"/>
  <path d="M837 252 L837 300" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#wipo-arrow)"/>
  <!-- outcome nodes -->
  <g>
    <rect x="20" y="304" width="206" height="60" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <text x="123" y="330" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">Fetch result_url</text>
    <text x="123" y="348" text-anchor="middle" font-size="8.8" fill="currentColor" fill-opacity="0.68">stamp provenance + hash</text>
  </g>
  <g>
    <rect x="258" y="304" width="206" height="60" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <text x="361" y="330" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">Structured error</text>
    <text x="361" y="348" text-anchor="middle" font-size="8.8" fill="currentColor" fill-opacity="0.68">categorization → alert ops</text>
  </g>
  <g>
    <rect x="496" y="304" width="206" height="60" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <text x="599" y="330" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">Paralegal quarantine</text>
    <text x="599" y="348" text-anchor="middle" font-size="8.8" fill="currentColor" fill-opacity="0.68">queue → human review</text>
  </g>
  <g>
    <rect x="734" y="304" width="206" height="60" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <text x="837" y="330" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">EPO Register</text>
    <text x="837" y="348" text-anchor="middle" font-size="8.8" fill="currentColor" fill-opacity="0.68">fallback adapter</text>
  </g>
  <!-- COMPLETED → validation gate -->
  <path d="M123 364 L123 412" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#wipo-arrow)"/>
  <g>
    <rect x="20" y="416" width="206" height="58" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5"/>
    <circle cx="40" cy="436" r="5" fill="var(--plum,#6a3a72)"/>
    <text x="123" y="440" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">Schema validation gate</text>
    <text x="123" y="458" text-anchor="middle" font-size="8.8" fill="currentColor" fill-opacity="0.68">→ trusted base date</text>
  </g>
  <!-- audit ledger footer band -->
  <rect x="20" y="502" width="920" height="46" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="5 4"/>
  <circle cx="44" cy="525" r="5" fill="var(--ink,#1f3a68)"/>
  <text x="480" y="521" text-anchor="middle" font-size="9.6" font-weight="700" fill="currentColor">Every state transition → append-only audit ledger · SHA-256 payload hash · UTC timestamp</text>
  <text x="480" y="537" text-anchor="middle" font-size="8.6" fill="currentColor" fill-opacity="0.68">raw pre-publication PCT content is never logged in the clear</text>
</svg>

## Compliance & Scope Boundaries

This adapter acquires and tracks WIPO/PCT job state; it does **not** compute deadlines, roll dates off non-working days, or make legal judgments. It hands validated base dates — international publication date, the 30/31-month national-phase anchor under PCT Articles 22 and 39, priority claims under Article 8 — to the calculation layer and stops there. Keeping acquisition and computation separate is a compliance boundary: the moment a poller starts "adjusting" a returned filing date it becomes an unauditable source of truth.

What the adapter is permitted to do is bounded by WIPO's published access terms. It may submit generation jobs, poll their status, and retrieve completed payloads within the fair-use quota tied to its credentials. It is prohibited from polling faster than the documented cadence allows, from ignoring a `Retry-After` header, and from retrieving or caching pre-publication PCT content in violation of the international publication embargo. Concretely:

- **Respect the asynchronous contract.** A `202` is an acknowledgement, not a result. Never interpret elapsed wall-clock time as completion — only the `status` field in the status payload advances the state machine.
- **Stay inside the rate policy.** Honor `Retry-After` and the `X-RateLimit-Remaining` metadata WIPO returns; treat an approaching quota as a signal to widen intervals, not to open more connections. Aggressive polling triggers IP-based throttling that degrades firm-wide synchronization, not just one job.
- **Preserve the embargo.** Priority and PCT data acquired before international publication is confidential; audit records store a hash and redacted field paths, never raw applicant content in the clear. Who may change poll cadence, credentials, or retention is itself governed by the [Security & Access Control Boundaries](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/) model.
- **Capture provenance on every payload.** Each completed result is stamped with its source URL, retrieval timestamp, and the access rule it was collected under before it enters normalization, matching the admissibility contract defined by the [Patent Office Portal Sync & Data Ingestion](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/) reference.

## Prerequisites & Dependency Map

The poller is a long-lived but stateless-per-job coroutine with a small pinned dependency surface. Before implementing it, the following must be in place:

- **WIPO API credentials.** An API key or OAuth client with access to the PCT/PATENTSCOPE data services, scoped to the offices and document types the firm actually dockets. Store secrets outside source control.
- **A completed-payload consumer.** The [Schema Validation & Error Categorization](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/) gate, which every `COMPLETED` result is handed to before it is trusted as a base date.
- **A canonical event target.** The `DocketEvent` shape defined by the [Core Docketing Architecture & Deadline Types](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/) reference, which validated results are normalized onto.
- **Library versions (pinned).** `httpx>=0.27` for async, connection-pooled HTTP; `pydantic>=2.6` for the job and payload contracts; `tenacity` optional for declarative retry. Timestamp handling uses the standard-library `zoneinfo` and `datetime` modules — never `pytz`. Python 3.11+ is required for the modern typing and `datetime` behavior used below.
- **An append-only audit sink.** A WORM-compliant store or append-only table for one record per state transition.

The poll cadence and quota are configuration, not code, so they can be tuned without a redeploy and cited to their governing source:

```yaml
# config/adapters/wipo_async.yaml
# WIPO/PCT asynchronous acquisition adapter — poll cadence and quota.
# PATENTSCOPE data services: https://patentscope.wipo.int
# PCT Article 20 (communication of the international application):
#   https://www.wipo.int/pct/en/texts/articles/
wipo_async:
  base_url: "https://api.wipo.int/v1"        # scope to credentialed data services
  access_rule: "PATENTSCOPE terms of service; PCT Arts. 8, 20, 22, 39"
  # Adaptive interval ladder (seconds): tight at first, then widen to a cap.
  poll_intervals: [2.0, 2.0, 2.0, 5.0, 10.0, 30.0]
  interval_cap_seconds: 30.0
  jitter_fraction: 0.15                       # +/-15% to avoid synchronized storms
  max_polls: 12                               # bounded; caps total wait, then quarantine
  request_timeout_seconds: 15.0
  honor_retry_after: true                     # obey Retry-After / X-RateLimit-Remaining
  terminal_states: ["COMPLETED", "FAILED", "EXPIRED", "CANCELLED"]
```

## Step-by-Step Implementation

Each step is independently verifiable — you can exercise the state machine, the backoff math, and the fetch against a mock WIPO endpoint before wiring in live credentials.

### Step 1 — Model the job lifecycle as an explicit state machine

WIPO enforces a deterministic `POST → 202 Accepted → Poll → Terminal State` workflow. Model every state explicitly so a deadline-critical payload is never silently dropped. Non-terminal states (`QUEUED`, `PROCESSING`) trigger a non-blocking wait; terminal states route deterministically: `COMPLETED` proceeds to validation, `FAILED` to structured error categorization, and `EXPIRED`/`CANCELLED` to a paralegal quarantine queue. Each transition is an auditable event, never an implicit side effect of a sleep timer.

```python
from enum import Enum


class JobState(str, Enum):
    QUEUED = "QUEUED"            # accepted, not yet processing — keep polling
    PROCESSING = "PROCESSING"   # generating — keep polling
    COMPLETED = "COMPLETED"     # terminal: fetch result, then validate
    FAILED = "FAILED"           # terminal: categorize error, alert ops
    EXPIRED = "EXPIRED"         # terminal: job aged out — paralegal review
    CANCELLED = "CANCELLED"     # terminal: cancelled upstream — paralegal review

    @property
    def is_terminal(self) -> bool:
        return self in (
            JobState.COMPLETED, JobState.FAILED,
            JobState.EXPIRED, JobState.CANCELLED,
        )
```

### Step 2 — Compute adaptive, jittered poll intervals

A fixed interval either wastes quota (too tight) or blows past a generation SLA (too loose). Use an adaptive ladder — 2s for the first three checks, then 5s, 10s, capped at 30s — and add randomized jitter (±15%) so that many paralegal workstations or batch workers polling at once do not synchronize into a request storm against WIPO. The full mathematical treatment, including the decorrelated-jitter variant, lives in the [Implementing Exponential Backoff for Patent APIs](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/wipo-api-async-polling-patterns/implementing-exponential-backoff-for-patent-apis/) guide.

```python
import random


def next_delay(base_intervals: list[float], attempt: int,
               cap: float = 30.0, jitter_fraction: float = 0.15) -> float:
    """Return the jittered wait before the next poll for a given attempt."""
    base = base_intervals[attempt] if attempt < len(base_intervals) else cap
    # Symmetric jitter in [-fraction, +fraction]; floor at 0.5s so we never
    # busy-poll even if jitter drives the value toward zero.
    jitter = base * jitter_fraction * (random.random() * 2 - 1)
    return max(0.5, base + jitter)
```

### Step 3 — Poll asynchronously until a terminal state

Use `asyncio` with `httpx.AsyncClient` for non-blocking, connection-pooled polling; a synchronous `requests` loop blocks the event loop and collapses throughput under concurrent docket loads. The coroutine validates the status shape on every poll, honors `Retry-After` on throttling, and terminates cleanly when the state machine reaches a terminal state or the bounded poll budget is exhausted.

```python
import asyncio
import logging
from datetime import datetime, timezone

import httpx
from pydantic import ValidationError

logger = logging.getLogger("wipo_async_poller")


class WipoAsyncPoller:
    def __init__(self, api_key: str, base_url: str = "https://api.wipo.int/v1",
                 base_intervals: list[float] | None = None) -> None:
        self.client = httpx.AsyncClient(
            base_url=base_url,
            headers={"Authorization": f"Bearer {api_key}",
                     "Accept": "application/json"},
            timeout=15.0,
            limits=httpx.Limits(max_connections=20, max_keepalive_connections=10),
        )
        self.base_intervals = base_intervals or [2.0, 2.0, 2.0, 5.0, 10.0, 30.0]

    async def poll_job(self, job_id: str, max_polls: int = 12) -> "JobStatus":
        for attempt in range(max_polls):
            try:
                response = await self.client.get(f"/jobs/{job_id}/status")
                # 429/503 carry Retry-After: obey it instead of our own ladder.
                if response.status_code in (429, 503):
                    retry_after = float(response.headers.get("Retry-After", 30))
                    logger.warning("Throttled on job %s; honoring Retry-After=%ss",
                                   job_id, retry_after)
                    await asyncio.sleep(retry_after)
                    continue
                response.raise_for_status()

                # Validate the status envelope BEFORE evaluating the state.
                status = JobStatus.model_validate(response.json())
                logger.info("Poll %d | job %s | %s | %s", attempt + 1, job_id,
                            status.state, datetime.now(timezone.utc).isoformat())

                if status.state.is_terminal:
                    return status  # COMPLETED/FAILED/EXPIRED/CANCELLED

                await asyncio.sleep(next_delay(self.base_intervals, attempt))

            except httpx.HTTPStatusError as exc:
                logger.warning("HTTP %s on poll %d for job %s",
                               exc.response.status_code, attempt + 1, job_id)
                await asyncio.sleep(next_delay(self.base_intervals, attempt))
            except ValidationError as exc:
                # A malformed status envelope is not retryable — the source
                # drifted. Halt and quarantine rather than guessing.
                logger.error("Schema violation for job %s: %s", job_id, exc)
                raise RuntimeError(f"Invalid WIPO status envelope: {exc}") from exc

        raise TimeoutError(
            f"Job {job_id} did not reach a terminal state within {max_polls} polls"
        )

    async def close(self) -> None:
        await self.client.aclose()
```

### Step 4 — Fetch and hand off the completed payload

A `COMPLETED` status carries a `result_url`, not the document itself. Fetch it, stamp provenance, and hand the raw bytes to the validation gate — never straight into the docketing database. `FAILED`, `EXPIRED`, and `CANCELLED` states are recorded and routed to their respective queues without a retrieval attempt.

## API Contract & Schema

The adapter exposes two typed contracts: the status envelope it polls and the completed payload it hands downstream. Both are UTC-normalized and validated before any state transition. Detailed retrieval and cryptographic validation of the priority document itself are covered in the [WIPO Priority Document Sync with Python Requests](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/wipo-api-async-polling-patterns/wipo-priority-document-sync-with-python-requests/) guide.

```python
from datetime import date, datetime, timezone
from zoneinfo import ZoneInfo

from pydantic import BaseModel, Field, field_validator


class JobStatus(BaseModel):
    """The polled status envelope. Only `state` advances the machine."""
    job_id: str
    state: JobState
    created_at: datetime
    updated_at: datetime | None = None
    result_url: str | None = None
    error_detail: str | None = None


class PriorityDocumentPayload(BaseModel):
    """A completed WIPO/PCT priority-document result, ready for validation."""
    application_number: str = Field(pattern=r"^[A-Z]{2}\d{10,15}$")
    filing_date: date
    country_code: str = Field(pattern=r"^[A-Z]{2}$")             # ISO-3166 alpha-2
    document_status: str = Field(pattern=r"^(PUBLISHED|PENDING|WITHDRAWN)$")
    document_url: str

    @field_validator("filing_date")
    @classmethod
    def _no_future_filing(cls, v: date) -> date:
        # A filing date after today is structurally impossible — CRITICAL.
        if v > datetime.now(ZoneInfo("UTC")).date():
            raise ValueError("filing_date cannot be in the future")
        return v
```

### Idempotency key and audit hash

WIPO jobs are frequently re-polled — after a retry, a nightly reconciliation, or a manual re-pull — so the ingestion boundary must be idempotent. Derive a deterministic key so a duplicate result collapses onto one ledger entry rather than creating a second docket event:

```python
import hashlib


def idempotency_key(source: str, application_number: str,
                    event_type: str, base_date: date) -> str:
    """Stable across re-fetches of the same logical event."""
    material = f"{source}|{application_number}|{event_type}|{base_date.isoformat()}"
    return hashlib.sha256(material.encode("utf-8")).hexdigest()


def payload_hash(raw_bytes: bytes) -> str:
    """SHA-256 of the raw result bytes — proves chain of custody."""
    return hashlib.sha256(raw_bytes).hexdigest()
```

The `payload_hash` is retained alongside the idempotency key. A re-fetch that yields the same key but a **different** hash is source drift — surfaced to the calculation layer as a re-computation signal, never a silent overwrite. Every poll and every retrieval writes one immutable audit record with the state, the UTC timestamp, and (for completed jobs) the payload hash; raw pre-publication content is never logged in the clear, satisfying the confidentiality boundary above.

## Edge Cases & Failure Modes

- **`202` misread as terminal.** The single most common defect: treating the acknowledgement as the result. The state machine only advances on the `status` field, so a `202` with no subsequent `COMPLETED` keeps polling until the budget is exhausted, then quarantines — it never fabricates a payload.
- **Job aged out (`EXPIRED`).** Long-running generation can outlive WIPO's job retention. An `EXPIRED` terminal state must re-submit a fresh job or flag for paralegal intervention; it must never be silently retried against the dead `job_id`.
- **Throttling mid-poll (`429`/`503`).** When quota is hit, WIPO returns `Retry-After`. Honor it verbatim instead of the local interval ladder, and widen subsequent intervals — opening more connections here guarantees a longer ban.
- **Schema drift in the status envelope.** A renamed field or a new state value raises `ValidationError`. This is not retryable: halt, preserve the raw envelope in the quarantine store, and alert, rather than validating against a guessed shape.
- **Thundering herd on shared deadlines.** Many workers polling the same batch (e.g. a firm's whole PCT portfolio near a publication window) synchronize without jitter. The ±15% jitter in Step 2 is mandatory, not decorative.
- **`NOT_FOUND` / `DOCUMENT_UNAVAILABLE` for legacy or annex records.** Some jurisdiction-specific annexes are absent from the WIPO API. On these states, route to a fallback rather than failing the docket: European supplementary bibliographic metadata is recovered through the [EPO Register Headless Browser Fallback](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/epo-register-headless-browser-fallback/) adapter. All fallback results run through the same validation gate and are logged separately from primary API metrics to prevent data contamination.
- **National-phase scope leakage.** WIPO's PCT data covers the contracting states but not national-phase prosecution. The poller must never attempt to resolve domestic-registry data outside WIPO's scope; cross-jurisdictional reconciliation happens post-ingestion via deterministic matching, not inside the polling loop.

## Verification & Regression Testing

Treat the poller and its interval ladder as code, and pin behavior against recorded WIPO responses (redacted). Because the loop is time-driven, tests must stub the transport and the clock rather than sleeping in real time.

```python
import pytest
from datetime import date


def test_state_terminality() -> None:
    assert JobState.COMPLETED.is_terminal is True
    assert JobState.PROCESSING.is_terminal is False


def test_jitter_stays_within_bounds() -> None:
    # 1000 draws around a 10s base must never leave +/-15% or floor at 0.5s.
    for _ in range(1000):
        d = next_delay([10.0], attempt=0, jitter_fraction=0.15)
        assert 8.5 <= d <= 11.5
        assert d >= 0.5


def test_future_filing_date_is_rejected() -> None:
    with pytest.raises(ValueError):
        PriorityDocumentPayload(
            application_number="US20240012345",
            filing_date=date(2999, 1, 1),
            country_code="US",
            document_status="PUBLISHED",
            document_url="https://example.test/doc.pdf",
        )


def test_idempotency_key_is_stable() -> None:
    a = idempotency_key("WIPO", "US20240012345", "PRIORITY_DOC", date(2024, 3, 1))
    b = idempotency_key("WIPO", "US20240012345", "PRIORITY_DOC", date(2024, 3, 1))
    assert a == b  # same logical event -> same ledger entry, no duplicate
```

A corpus of recorded status transitions — `QUEUED → PROCESSING → COMPLETED`, plus each failure terminal — is the best defense against a change that accidentally makes a non-terminal state look terminal (or the reverse). Run the corpus in CI before promoting any change to the interval ladder or the state enum.

## Operational Action Summary

**Operational Action:** Version-control the interval ladder, jitter fraction, and poll budget as configuration, and pin them per credential tier so a quota change is a config edit, not a redeploy. Cite each value to its governing WIPO/PCT source in a comment.

**Operational Action:** Enforce the idempotency key at the ingestion boundary and retain the SHA-256 payload hash. A re-polled job must resolve to the same ledger entry; a changed hash on the same key raises a source-drift alert, never a silent overwrite.

**Operational Action:** Log every state transition to append-only storage with a UTC timestamp; never write pre-publication PCT content in the clear. Route `EXPIRED`/`CANCELLED`/`FAILED` jobs to a paralegal quarantine queue and gate any change to poll cadence or retention behind the [Security & Access Control Boundaries](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/) model.

## Frequently Asked Questions

<details>
<summary>Why does WIPO return HTTP 202 instead of the document I requested?</summary>
<div class="details-body">
Priority-document and PCT data generation is asynchronous by design. A <code>202 Accepted</code> means WIPO has queued the request for background processing and returned a <code>job_id</code>, not the finished payload. The document only becomes available at the <code>result_url</code> once the job reaches a <code>COMPLETED</code> state. Treating the <code>202</code> as terminal — or assuming completion after a fixed sleep — is the most common cause of missed retrievals; only the <code>status</code> field should advance your state machine.
</div>
</details>

<details>
<summary>How fast can I poll the WIPO status endpoint without getting throttled?</summary>
<div class="details-body">
Start tight and widen: roughly 2 seconds for the first three checks, then 5s, 10s, capped at 30s, with ±15% jitter so concurrent workers do not synchronize. Always honor the <code>Retry-After</code> header and watch <code>X-RateLimit-Remaining</code>; when quota is low, widen intervals rather than opening more connections. Aggressive fixed-interval polling triggers IP-based throttling that affects your whole firm, not just one job.
</div>
</details>

<details>
<summary>What should happen when a WIPO job comes back EXPIRED?</summary>
<div class="details-body">
An <code>EXPIRED</code> terminal state means the job aged out of WIPO's retention before you retrieved it. Do not retry the dead <code>job_id</code>. Submit a fresh generation job or flag the record for paralegal intervention, and write the expiry to the audit ledger so the deadline owner can see why the document is not yet in the system.
</div>
</details>

<details>
<summary>Should the async poller ever calculate the 30-month national phase deadline itself?</summary>
<div class="details-body">
No. The adapter's job is to acquire the base date — the international filing or priority date under PCT Articles 8, 22, and 39 — and hand it, validated, to the deadline engine. Keeping acquisition and calculation separate is a compliance boundary: any date arithmetic (including weekend and holiday rolls) belongs to the rule engine, so a reviewer can always distinguish what WIPO returned from what the pipeline computed.
</div>
</details>

<details>
<summary>What do I do when WIPO returns NOT_FOUND for a document I know exists?</summary>
<div class="details-body">
Some jurisdiction-specific annexes and legacy records are simply absent from the WIPO API. On <code>NOT_FOUND</code> or <code>DOCUMENT_UNAVAILABLE</code>, route to a fallback instead of failing the docket — for European filings, the EPO Register headless-browser adapter can supply supplementary bibliographic metadata. Run every fallback result through the same validation gate and log it separately from primary API metrics so the two sources never contaminate each other.
</div>
</details>

## Related

- [Patent Office Portal Sync & Data Ingestion](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/) — the acquisition pipeline this adapter feeds and the provenance contract every payload must satisfy.
- [Implementing Exponential Backoff for Patent APIs](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/wipo-api-async-polling-patterns/implementing-exponential-backoff-for-patent-apis/) — the full backoff-curve and jitter mathematics behind Step 2.
- [WIPO Priority Document Sync with Python Requests](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/wipo-api-async-polling-patterns/wipo-priority-document-sync-with-python-requests/) — retrieving and cryptographically validating the completed priority document.
- [Schema Validation & Error Categorization](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/) — the gate every COMPLETED payload passes through before it becomes a base date.
- [EPO Register Headless Browser Fallback](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/epo-register-headless-browser-fallback/) — the fallback path for records the WIPO API returns as unavailable.

↑ Back to [Patent Office Portal Sync & Data Ingestion](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/)

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to poll the WIPO asynchronous API for patent docketing data",
  "description": "Model the WIPO 202-Accepted job lifecycle as an explicit state machine and poll it with adaptive, jittered intervals until a terminal state, then validate and hand off the completed payload with an idempotency key and audit hash.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Model the job lifecycle as a state machine", "text": "Represent QUEUED, PROCESSING, COMPLETED, FAILED, EXPIRED, and CANCELLED explicitly so non-terminal states keep polling and each terminal state routes deterministically to validation, error categorization, or a paralegal queue."},
    {"@type": "HowToStep", "position": 2, "name": "Compute adaptive jittered poll intervals", "text": "Use an interval ladder of about 2s, 2s, 2s, 5s, 10s, capped at 30s, with plus-or-minus 15 percent jitter so concurrent workers do not synchronize into a request storm."},
    {"@type": "HowToStep", "position": 3, "name": "Poll asynchronously until a terminal state", "text": "Use httpx AsyncClient to poll the status endpoint, validate the status envelope before evaluating state, honor Retry-After on 429 and 503, and stop when a terminal state is reached or the bounded poll budget is exhausted."},
    {"@type": "HowToStep", "position": 4, "name": "Fetch and hand off the completed payload", "text": "On COMPLETED, fetch the result_url, stamp provenance, compute the payload hash and idempotency key, and hand the raw bytes to the schema validation gate rather than the database."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "Why does WIPO return HTTP 202 instead of the document I requested?", "acceptedAnswer": {"@type": "Answer", "text": "Priority-document and PCT data generation is asynchronous. A 202 Accepted means WIPO queued the request and returned a job_id, not the finished payload. The document is only available at the result_url once the job reaches a COMPLETED state. Only the status field should advance your state machine; treating the 202 as terminal or assuming completion after a fixed sleep is the most common cause of missed retrievals."}},
    {"@type": "Question", "name": "How fast can I poll the WIPO status endpoint without getting throttled?", "acceptedAnswer": {"@type": "Answer", "text": "Start tight and widen: about 2 seconds for the first three checks, then 5s, 10s, capped at 30s, with plus-or-minus 15 percent jitter so concurrent workers do not synchronize. Always honor the Retry-After header and watch X-RateLimit-Remaining, and when quota is low widen intervals rather than opening more connections, because aggressive polling triggers IP-based throttling that affects the whole firm."}},
    {"@type": "Question", "name": "What should happen when a WIPO job comes back EXPIRED?", "acceptedAnswer": {"@type": "Answer", "text": "An EXPIRED terminal state means the job aged out of WIPO's retention before retrieval. Do not retry the dead job_id. Submit a fresh generation job or flag the record for paralegal intervention, and write the expiry to the audit ledger so the deadline owner can see why the document is not yet in the system."}},
    {"@type": "Question", "name": "Should the async poller ever calculate the 30-month national phase deadline itself?", "acceptedAnswer": {"@type": "Answer", "text": "No. The adapter acquires the base date such as the international filing or priority date under PCT Articles 8, 22, and 39 and hands it validated to the deadline engine. Any date arithmetic, including weekend and holiday rolls, belongs to the rule engine so a reviewer can always distinguish what WIPO returned from what the pipeline computed."}},
    {"@type": "Question", "name": "What do I do when WIPO returns NOT_FOUND for a document I know exists?", "acceptedAnswer": {"@type": "Answer", "text": "Some jurisdiction-specific annexes and legacy records are absent from the WIPO API. On NOT_FOUND or DOCUMENT_UNAVAILABLE, route to a fallback instead of failing the docket; for European filings the EPO Register headless-browser adapter can supply supplementary bibliographic metadata. Run every fallback result through the same validation gate and log it separately so the two sources never contaminate each other."}}
  ]
}
</script>
