---
title: USPTO Patent Center Web Scraping
description: A deterministic, audit-grade fallback that reconstructs USPTO application status from Patent Center when the Open Data APIs are unavailable — headless orchestration, network interception, strict Pydantic validation, idempotent writes, and the compliance boundaries scraping must respect.
slug: uspto-patent-center-web-scraping
type: guide
breadcrumb: USPTO Patent Center Web Scraping
datePublished: 2025-11-10
dateModified: 2026-07-02
---

# USPTO Patent Center Web Scraping: Implementation Architecture for Docketing Sync

A docketing system computes irreversible US deadlines — the 35 U.S.C. § 133 Office action response window, the issue-fee period under 37 CFR § 1.311, the 3.5/7.5/11.5-year maintenance-fee anniversaries under 35 U.S.C. § 41(b) — directly from the application status and mail dates the USPTO publishes. The sanctioned machine-readable channels are the Open Data Portal (ODP) / PatentsView APIs and the Patent Center bulk data products; the primary integration against them, including field-level structure and schema pinning, is the [USPTO Data Schema Mapping](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/uspto-data-schema-mapping/) reference. This page solves the narrower problem of what a docketing platform does when that API path degrades — returning `429`/`5xx` under quota pressure, lagging behind a Patent Center status transition, or omitting a field the deadline engine needs — and application state must still be reconstructed with the same determinism and audit discipline.

Web scraping is a strictly secondary ingestion vector within the broader [Patent Office Portal Sync & Data Ingestion](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/) layer. It exists to keep deadline calculation alive during API outages, not to replace the API, and it inherits every constraint the primary path enforces: extracted fields are validated before they touch date arithmetic, every invocation is logged to an append-only audit trail, and any record that fails validation is quarantined for paralegal review rather than silently guessed at. The cross-office equivalent for Europe is documented in [EPO Register Headless Browser Fallback](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/epo-register-headless-browser-fallback/), which faces a divergent rendering engine and authentication flow but the same discipline.

<svg viewBox="0 0 960 520" role="img" aria-labelledby="usc-title usc-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="usc-title">Circuit-breaker routing between the USPTO Open Data API and the Patent Center headless fallback</title>
  <desc id="usc-desc">An Open Data / PatentsView API probe returning application status and transaction history feeds a circuit breaker. When the API is healthy the USE_API route flows straight to a strict Pydantic validation gate. On a 429 or 5xx surviving three backoff retries, a null deadline-bearing field such as the mail date, or a status older than the 24-hour freshness window, the breaker trips to the FALLBACK route, which drives a headless Playwright session against patentcenter.uspto.gov, captures the XHR JSON the page fetches for its own rendering (falling back to anchored DOM text), and converges on the same validation gate. A 403 or CAPTCHA takes the MANUAL route straight to a human ingestion queue and never reaches the browser. Valid records build one canonical DocketEvent carrying a SHA-256 audit hash, which is upserted idempotently into the ingestion ledger with ON CONFLICT DO NOTHING; invalid records are quarantined for paralegal review.</desc>
  <defs>
    <marker id="usc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <!-- Open Data / PatentsView API probe -->
  <g>
    <rect x="24" y="236" width="150" height="76" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <circle cx="42" cy="258" r="5" fill="var(--ink,#1f3a68)"/>
    <text x="99" y="262" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">Open Data /</text>
    <text x="99" y="278" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">PatentsView API</text>
    <text x="99" y="298" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.68">status + history</text>
  </g>
  <!-- circuit breaker -->
  <g>
    <rect x="214" y="206" width="180" height="132" rx="12" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5"/>
    <circle cx="232" cy="226" r="6" fill="var(--gold,#c9962b)"/>
    <text x="248" y="230" font-size="11.5" font-weight="700" letter-spacing="0.04em" fill="currentColor">CIRCUIT BREAKER</text>
    <text x="230" y="256" font-size="9.3" fill="currentColor" fill-opacity="0.78">429 / 5xx · 3 retries</text>
    <text x="230" y="275" font-size="9.3" fill="currentColor" fill-opacity="0.78">null mail-date field</text>
    <text x="230" y="294" font-size="9.3" fill="currentColor" fill-opacity="0.78">status stale &gt; 24h</text>
    <text x="230" y="320" font-size="8.8" font-weight="600" fill="var(--plum,#6a3a72)">403 → manual, never scrape</text>
  </g>
  <!-- headless fallback -->
  <g>
    <rect x="436" y="232" width="164" height="82" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <circle cx="454" cy="252" r="5" fill="var(--teal,#2e6f7a)"/>
    <text x="518" y="256" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">Headless Playwright</text>
    <text x="518" y="274" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.68">patentcenter.uspto.gov</text>
    <text x="518" y="289" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.68">capture XHR JSON, not HTML</text>
    <text x="518" y="304" text-anchor="middle" font-size="8.5" fill="currentColor" fill-opacity="0.68">3s throttle · assets blocked</text>
  </g>
  <!-- validation gate -->
  <g>
    <rect x="610" y="150" width="160" height="96" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5"/>
    <circle cx="628" cy="170" r="5" fill="var(--plum,#6a3a72)"/>
    <text x="690" y="176" text-anchor="middle" font-size="12.5" font-weight="700" fill="currentColor">Pydantic v2 gate</text>
    <text x="690" y="196" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.68">strict · reject, no repair</text>
    <text x="690" y="211" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.68">localize ET → UTC</text>
    <text x="690" y="226" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.68">data minimization</text>
  </g>
  <!-- canonical DocketEvent -->
  <g>
    <rect x="800" y="150" width="150" height="96" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.5"/>
    <text x="875" y="174" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">Canonical</text>
    <text x="875" y="190" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">DocketEvent</text>
    <text x="875" y="210" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.68">+ SHA-256 audit</text>
    <text x="875" y="226" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.68">idempotency key</text>
  </g>
  <!-- idempotent ledger -->
  <g>
    <rect x="800" y="286" width="150" height="72" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <circle cx="818" cy="308" r="5" fill="var(--teal,#2e6f7a)"/>
    <text x="875" y="312" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">Ingestion ledger</text>
    <text x="875" y="331" text-anchor="middle" font-size="8.8" fill="currentColor" fill-opacity="0.68">upsert ON CONFLICT</text>
    <text x="875" y="345" text-anchor="middle" font-size="8.8" fill="currentColor" fill-opacity="0.68">DO NOTHING</text>
  </g>
  <!-- quarantine -->
  <g>
    <rect x="605" y="300" width="170" height="60" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <circle cx="623" cy="322" r="5" fill="var(--plum,#6a3a72)"/>
    <text x="695" y="326" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">Quarantine</text>
    <text x="695" y="344" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.68">→ paralegal review</text>
  </g>
  <!-- manual queue -->
  <g>
    <rect x="436" y="424" width="210" height="64" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <circle cx="454" cy="446" r="5" fill="var(--gold,#c9962b)"/>
    <text x="541" y="450" text-anchor="middle" font-size="12.5" font-weight="700" fill="currentColor">Manual ingestion queue</text>
    <text x="541" y="470" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.68">human review — never evade</text>
  </g>
  <!-- flow arrows -->
  <g fill="none" stroke="currentColor" stroke-width="1.6">
    <path d="M174 274 L210 274" marker-end="url(#usc-arrow)"/>
    <path d="M394 272 L432 272" marker-end="url(#usc-arrow)"/>
    <path d="M394 234 C 500 150, 556 168, 606 176" marker-end="url(#usc-arrow)"/>
    <path d="M600 260 C 616 248, 610 226, 610 216" marker-end="url(#usc-arrow)"/>
    <path d="M770 190 L796 190" marker-end="url(#usc-arrow)"/>
    <path d="M875 246 L875 282" marker-end="url(#usc-arrow)"/>
    <path d="M690 246 L690 296" marker-end="url(#usc-arrow)"/>
    <path d="M394 308 C 398 456, 412 456, 432 456" marker-end="url(#usc-arrow)"/>
  </g>
  <!-- route + edge labels -->
  <g font-size="9" font-weight="700" fill="currentColor" fill-opacity="0.85">
    <text x="500" y="150" text-anchor="middle">USE_API · healthy</text>
    <text x="413" y="264" text-anchor="middle" fill-opacity="0.7" font-weight="600">FALLBACK</text>
    <text x="405" y="392" font-weight="600" fill="var(--plum,#6a3a72)">403 / CAPTCHA</text>
    <text x="784" y="184" text-anchor="middle" fill="var(--teal,#2e6f7a)">valid</text>
    <text x="700" y="278" fill="var(--plum,#6a3a72)">invalid</text>
    <text x="40" y="430" font-weight="600" fill-opacity="0.6">USE_API and FALLBACK converge on one validation gate</text>
  </g>
</svg>

## Compliance & Scope Boundaries

The USPTO offers programmatic access through the Open Data Portal and PatentsView under their published terms; it does not sanction automation that degrades the human-facing Patent Center application or circumvents access controls. The fallback therefore operates inside a tight envelope, and these boundaries belong in code review before anything ships:

- **API-first, always.** The scraper may fire only after the ODP/PatentsView path has genuinely failed. Preferring the browser because it is easier to write is a terms-of-service violation and multiplies both compute cost and fingerprinting exposure. Where bulk data products or the API satisfy a need, they take precedence unconditionally.
- **Honor `robots.txt` and throttle hard.** Retrieval from `patentcenter.uspto.gov` and `ppubs.uspto.gov` must respect the site's `robots.txt` directives and published rate expectations, enforce a minimum delay between sequential requests, and keep no more than three concurrent requests per source IP. Honor `429 Too Many Requests` and the `Retry-After` header exactly as the API path does.
- **US jurisdiction only.** This path is scoped to US filings. Cross-office synchronization uses distinct rendering and authentication patterns — European register state via the EPO fallback above, and international PCT events via the asynchronous cadence described in [WIPO API Async Polling Patterns](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/wipo-api-async-polling-patterns/).
- **Data minimization and access control.** Extract only the fields required for deadline calculation and fee tracking. Correspondence-address and practitioner details are gated per [Security & Access Control Boundaries](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/) before any payload enters analytics or reminder pipelines. Do not cache full HTML or retain session cookies past the execution lifecycle.
- **Computation is advisory, never authoritative.** A date reconstructed from Patent Center is decision-support. The controlling deadline is whatever the USPTO recognizes, and every emitted value must be traceable to the exact source event, extraction method, and rule version that produced it.
- **No control-circumvention.** A `403`, a CAPTCHA challenge, or an IP block is a hard stop — never a signal to rotate proxies aggressively or solve the challenge. It halts automation and routes the application to a manual ingestion queue.

## Prerequisites & Dependency Map

The scraper worker has a small, explicit dependency surface. Pin every item so a behavioral change is a reviewable diff rather than ambient drift.

| Dependency | Minimum version | Role |
|---|---|---|
| Python | 3.11 | Native `zoneinfo`, `datetime.UTC`, structural pattern matching |
| `playwright` | 1.44 | Headless Chromium orchestration, XHR/network interception |
| `pydantic` | 2.5 | Extracted-payload validation and coercion |
| `tenacity` | 8.2 | Declarative backoff on the primary ODP path |
| `httpx` | 0.27 | HTTP/2 client for the API probe that precedes fallback |
| `tzdata` | 2024.1+ | IANA zone database on platforms without a system copy |

The scraper also depends on a versioned adapter descriptor that pins its trigger conditions, throttle, and the CSS/XHR selectors it targets. Treat that descriptor as code:

```yaml
# uspto_patent_center_fallback.yaml
# Access authority: 37 CFR 1.14 — https://www.ecfr.gov/current/title-37/section-1.14
# ODP / PatentsView terms: https://developer.uspto.gov/
# robots.txt: https://patentcenter.uspto.gov/robots.txt (re-fetch and diff on each deploy)
source: uspto_patent_center
selector_version: "2026-06-01"     # bump when the Patent Center UI restructures
api_probe_timeout_s: 8
fallback:
  min_request_interval_s: 3.0      # per-application throttle
  max_concurrency_per_ip: 3
  nav_timeout_ms: 30000
  networkidle_timeout_ms: 15000
breaker:
  max_api_retries: 3               # exponential backoff before the breaker trips
  freshness_window_hours: 24       # status older than this is treated as stale
  min_success_rate: 0.80           # 24h fallback success floor; below it, auto-disable
  hard_stop_status: [403]          # never retry; route to manual queue
```

## Step-by-Step Implementation

Each step is independently verifiable: you can exercise the breaker logic, the extraction, and the validation gate in isolation before wiring them together.

### Step 1 — Route through a deterministic circuit breaker

Never call the scraper directly. A breaker evaluates whether the ODP/PatentsView path is genuinely unhealthy, and only then authorizes the browser. Throughput management on the primary path — token buckets, `Retry-After` compliance — mirrors the strategy in [implementing exponential backoff for patent APIs](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/wipo-api-async-polling-patterns/implementing-exponential-backoff-for-patent-apis/).

```python
from __future__ import annotations
from dataclasses import dataclass
from datetime import datetime, timedelta, UTC
from enum import Enum

class Route(str, Enum):
    API = "api"
    FALLBACK = "fallback"
    MANUAL = "manual"

@dataclass(frozen=True)
class ApiProbe:
    status_code: int | None          # None => transport failure after retries
    status_age_hours: float | None   # age of the newest status the API returned
    deadline_field_present: bool     # e.g. Office action mail date populated

def decide_route(probe: ApiProbe, *, freshness_window_hours: float = 24.0) -> Route:
    # A 403 is a hard stop — never a fallback trigger.
    if probe.status_code == 403:
        return Route.MANUAL
    api_unhealthy = (
        probe.status_code is None
        or probe.status_code == 429
        or probe.status_code >= 500
        or not probe.deadline_field_present
        or (probe.status_age_hours is not None
            and probe.status_age_hours > freshness_window_hours)
    )
    return Route.FALLBACK if api_unhealthy else Route.API
```

### Step 2 — Execute the headless extraction deterministically

Patent Center renders client-side and issues dynamic CSRF tokens and asynchronous XHR payloads, so a plain `httpx`/`requests` GET returns an empty DOM shell. Intercept the JSON the page fetches for its own rendering; fall back to DOM text only if interception yields nothing. Always block heavy assets and always tear down the context.

```python
import asyncio
from typing import Any
from playwright.async_api import async_playwright, Response

_UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
       "(KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36")

async def fetch_patent_center(application_number: str,
                              proxy_url: str | None = None) -> dict[str, Any]:
    captured: list[dict[str, Any]] = []

    async def on_response(response: Response) -> None:
        url = response.url
        if response.status == 200 and ("patentcenter" in url or "/api/" in url):
            try:
                data = await response.json()
            except Exception:
                return  # non-JSON (HTML/asset) — ignore
            if isinstance(data, dict) and "applicationNumberText" in data:
                captured.append(data)

    async with async_playwright() as p:
        launch_kwargs: dict[str, Any] = {
            "headless": True,
            "args": ["--disable-gpu", "--no-sandbox", "--disable-dev-shm-usage"],
        }
        if proxy_url:
            launch_kwargs["proxy"] = {"server": proxy_url}
        browser = await p.chromium.launch(**launch_kwargs)
        context = await browser.new_context(
            viewport={"width": 1280, "height": 800}, user_agent=_UA,
        )
        # Block fonts/images/media — status JSON never lives in them.
        await context.route(
            "**/*",
            lambda route: route.abort()
            if route.request.resource_type in {"image", "font", "media"}
            else route.continue_(),
        )
        page = await context.new_page()
        page.on("response", on_response)
        try:
            url = ("https://patentcenter.uspto.gov/#!/applications/"
                   f"{application_number.replace('/', '').replace(',', '')}")
            await page.goto(url, wait_until="domcontentloaded", timeout=30000)
            await page.wait_for_load_state("networkidle", timeout=15000)
            if not captured:  # interception empty — anchored DOM fallback
                el = page.locator("text=Application Status").first
                if await el.count() > 0:
                    captured.append({"applicationNumberText": application_number,
                                     "fallbackStatusText": await el.inner_text()})
        finally:
            await context.close()
            await browser.close()
    return {"application_number": application_number, "payloads": captured}
```

### Step 3 — Normalize and validate against a strict schema

Raw payloads never touch the docketing database. Coerce them through a strict Pydantic model that rejects — rather than repairs — anything malformed, and normalize every timestamp to UTC using `zoneinfo`. USPTO mail dates are Eastern-time business events; anchoring them to `America/New_York` before converting to UTC prevents the off-by-one that silently shifts a § 133 deadline. The field-level error taxonomy this gate raises is defined in [Schema Validation & Error Categorization](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/).

```python
from datetime import date, datetime, UTC
from enum import Enum
from zoneinfo import ZoneInfo
from pydantic import BaseModel, ConfigDict, Field, field_validator

USPTO_TZ = ZoneInfo("America/New_York")

class ApplicationStatus(str, Enum):
    PENDING = "Pending"
    PUBLISHED = "Published"
    ABANDONED = "Abandoned"
    PATENTED = "Patented"
    UNDER_EXAM = "Docketed New Case - Ready for Examination"

class USPTOPayload(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    application_number: str = Field(alias="applicationNumberText", min_length=8)
    status: ApplicationStatus = Field(alias="applicationStatusCategory")
    filing_date: date = Field(alias="filingDate")
    status_date: date = Field(alias="applicationStatusDate")
    mail_date: datetime | None = Field(default=None, alias="lastActionMailDate")
    title: str | None = Field(default=None, alias="inventionTitle")

    @field_validator("mail_date", mode="after")
    @classmethod
    def _to_utc(cls, v: datetime | None) -> datetime | None:
        if v is None:
            return None
        # Naive mail dates are Eastern business events → localize, then UTC.
        aware = v.replace(tzinfo=USPTO_TZ) if v.tzinfo is None else v
        return aware.astimezone(UTC)
```

## API Contract & Schema

Both the API path and the scraper converge on one canonical record, so downstream deadline logic never learns which vector produced a datum. The idempotency key collapses retries and overlapping fallbacks into a single docket entry, and the audit hash makes every write provable.

```python
import hashlib, json
from datetime import datetime, UTC
from pydantic import BaseModel

class DocketEvent(BaseModel):
    application_number: str
    status: ApplicationStatus
    mail_date_utc: datetime | None
    source: str                      # "uspto_api" | "uspto_patent_center_fallback"
    selector_version: str | None     # set only on fallback records
    retrieved_at: datetime
    audit_hash: str

def build_event(p: USPTOPayload, *, source: str,
                selector_version: str | None) -> DocketEvent:
    # Idempotency: same application + status + status_date => same key.
    key_material = f"{p.application_number}|{p.status.value}|{p.status_date.isoformat()}"
    audit_hash = hashlib.sha256(
        json.dumps({"key": key_material, "src": source}, sort_keys=True).encode()
    ).hexdigest()
    return DocketEvent(
        application_number=p.application_number,
        status=p.status,
        mail_date_utc=p.mail_date,
        source=source,
        selector_version=selector_version,
        retrieved_at=datetime.now(UTC),
        audit_hash=audit_hash,
    )
```

Persist with an upsert keyed on `audit_hash` so a replayed extraction returns the identical stored record without re-firing reminder webhooks:

```sql
INSERT INTO docket_events (audit_hash, application_number, status,
                           mail_date_utc, source, retrieved_at)
VALUES (%s, %s, %s, %s, %s, %s)
ON CONFLICT (audit_hash) DO NOTHING;
```

Mail dates feed the statutory rule engine owned by [Automated Deadline Calculation & Rule Engines](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/), which maps them to actionable dates: Office action responses at three months (extendable to six with fees), issue-fee payment at three months from the Notice of Allowance, and the maintenance-fee windows. The maintenance-fee case is intricate enough to have its own handling in [Handling USPTO Maintenance Fee Notification Parsing](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/uspto-patent-center-web-scraping/handling-uspto-maintenance-fee-notification-parsing/).

## Edge Cases & Failure Modes

- **Status staleness after a transition.** Patent Center can display a fresh status the ODP API has not yet materialized. The breaker's `freshness_window_hours` treats an API status older than the window as unhealthy and routes to the browser, so a mailed Office action is not missed while the API catches up.
- **Continuation and reissue application numbers.** Serial-number formatting differs across `08/`, `16/`, and PCT-derived national-stage numbers. Normalize by stripping separators before navigation, and let the `min_length=8` validator reject a truncated number rather than fetching the wrong application.
- **Holiday and weekend mail-date rounding.** A mail date landing on a federal holiday or weekend does not itself shift, but the downstream response deadline does under 35 U.S.C. § 21(b). Keep the raw UTC mail date immutable and let the rule engine apply the shift, so provenance is never lost.
- **UI restructure breaks every selector.** Selectors are pinned to `selector_version`, and the breaker tracks a 24-hour fallback success rate. A layout change drops that rate below `min_success_rate`, auto-disabling automation and routing to the manual queue instead of writing garbage.
- **CAPTCHA / 403 / IP block.** A hard stop. Never rotate proxies to evade it; halt and queue the application for manual ingestion.
- **Duplicate writes under retry.** Transient network failures trigger retries that would otherwise double-book a docket entry; the `audit_hash` idempotency key plus `ON CONFLICT DO NOTHING` collapses them to one.

## Verification & Regression Testing

Assert the breaker and the validation gate against known inputs so a refactor cannot silently loosen them.

```python
def test_403_is_hard_stop() -> None:
    probe = ApiProbe(status_code=403, status_age_hours=1.0,
                     deadline_field_present=True)
    assert decide_route(probe) is Route.MANUAL

def test_stale_status_triggers_fallback() -> None:
    probe = ApiProbe(status_code=200, status_age_hours=48.0,
                     deadline_field_present=True)
    assert decide_route(probe, freshness_window_hours=24.0) is Route.FALLBACK

def test_healthy_api_stays_on_api() -> None:
    probe = ApiProbe(status_code=200, status_age_hours=2.0,
                     deadline_field_present=True)
    assert decide_route(probe) is Route.API

def test_eastern_mail_date_normalizes_to_utc() -> None:
    # A mail date stamped 2026-03-02 (EST, UTC-5) must not roll back a day.
    p = USPTOPayload.model_validate({
        "applicationNumberText": "16123456",
        "applicationStatusCategory": "Published",
        "filingDate": "2024-01-15",
        "applicationStatusDate": "2026-03-02",
        "lastActionMailDate": "2026-03-02T00:00:00",
    })
    assert p.mail_date is not None
    assert p.mail_date.tzinfo is UTC
    assert p.mail_date.isoformat() == "2026-03-02T05:00:00+00:00"

def test_idempotent_replay_yields_same_hash() -> None:
    p = USPTOPayload.model_validate({
        "applicationNumberText": "16123456",
        "applicationStatusCategory": "Patented",
        "filingDate": "2024-01-15",
        "applicationStatusDate": "2026-05-01",
    })
    a = build_event(p, source="uspto_api", selector_version=None)
    b = build_event(p, source="uspto_api", selector_version=None)
    assert a.audit_hash == b.audit_hash
```

## Operational Action Summary

**Operational Action:** Gate the scraper behind the circuit breaker only — never call `fetch_patent_center` directly. Treat a `403`/CAPTCHA as a hard stop to a manual queue, and auto-disable automation when the 24-hour fallback success rate drops below the pinned `min_success_rate`.

**Operational Action:** Treat `uspto_patent_center_fallback.yaml` as code. Pin `selector_version`, review selector changes against the live Patent Center UI, re-fetch and diff `robots.txt` on each deploy, and enforce the 3-second throttle and three-per-IP concurrency cap in the async queue so retrieval never degrades USPTO infrastructure.

**Operational Action:** Log every scraper invocation to append-only storage — correlation ID, trigger reason, endpoint URL, HTTP status, extracted field count, validation status, and the `audit_hash` — with retention aligned to your firm's legal-practice standards, and route every quarantined record to a paralegal dashboard with a side-by-side DOM snapshot and API-response diff before any deadline is updated.

## Frequently Asked Questions

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to reconstruct USPTO application status with a Patent Center scraping fallback",
  "description": "Build a deterministic, audit-grade fallback that reconstructs USPTO application status from Patent Center when the Open Data / PatentsView APIs are unavailable.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Route through a circuit breaker", "text": "Evaluate API status, deadline-bearing field completeness, and status freshness, and invoke the scraper only when the API path is demonstrably unhealthy; a 403 routes to manual ingestion."},
    {"@type": "HowToStep", "position": 2, "name": "Execute the headless extraction", "text": "Launch headless Chromium with asset blocking, intercept the XHR JSON Patent Center fetches for its own rendering, fall back to anchored DOM text only if interception is empty, and always tear down the context."},
    {"@type": "HowToStep", "position": 3, "name": "Normalize and validate", "text": "Coerce the raw payload through a strict Pydantic model, localize Eastern mail dates before converting to UTC, and quarantine any record with a missing field or malformed application number rather than repairing it."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "When should a docketing system fall back from the USPTO API to scraping Patent Center?", "acceptedAnswer": {"@type": "Answer", "text": "Only after the Open Data / PatentsView path is demonstrably unhealthy: a 429 or 5xx surviving three backoff retries, a null deadline-bearing field such as the mail date, or a status older than the freshness window. An HTTP 403 is never a fallback trigger and routes to manual ingestion."}},
    {"@type": "Question", "name": "Is scraping the Patent Center web application permitted?", "acceptedAnswer": {"@type": "Answer", "text": "Only as a last-resort fallback within limits: honor robots.txt and published rate expectations, enforce a minimum delay between requests and no more than three concurrent requests per IP, honor 429 and Retry-After, do not circumvent access controls or solve CAPTCHAs, and do not cache full HTML or retain session cookies."}},
    {"@type": "Question", "name": "Why does a plain HTTP GET return an empty page from Patent Center?", "acceptedAnswer": {"@type": "Answer", "text": "Patent Center renders client-side with dynamic CSRF tokens and asynchronous XHR payloads, so a requests or urllib GET returns an empty DOM shell. A headless browser is required, and intercepting the JSON the page fetches for its own rendering is more robust than parsing HTML."}},
    {"@type": "Question", "name": "How do I stop a scraper from creating duplicate docket entries?", "acceptedAnswer": {"@type": "Answer", "text": "Build an idempotency key from the application number plus its status and status date, hash it into an audit_hash, and upsert with ON CONFLICT DO NOTHING. Replaying the same extraction returns the identical stored record without re-firing reminder webhooks."}},
    {"@type": "Question", "name": "Should a status scraped from Patent Center be treated as an authoritative deadline?", "acceptedAnswer": {"@type": "Answer", "text": "No. Reconstructed status is decision-support only. The controlling deadline is whatever the USPTO recognizes, every value must be traceable via its audit hash, and records that fail validation are quarantined for paralegal review rather than used automatically."}}
  ]
}
</script>

## Related

- [Patent Office Portal Sync & Data Ingestion](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/) — the ingestion layer this path plugs into
- [USPTO Data Schema Mapping](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/uspto-data-schema-mapping/) — the primary API path and field structure this fallback backs up
- [EPO Register Headless Browser Fallback](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/epo-register-headless-browser-fallback/) — the sibling European-jurisdiction fallback
- [Schema Validation & Error Categorization](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/schema-validation-error-categorization/) — the field-level error taxonomy the validation gate raises
- [Handling USPTO Maintenance Fee Notification Parsing](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/uspto-patent-center-web-scraping/handling-uspto-maintenance-fee-notification-parsing/) — surcharge-tier and grace-period parsing downstream of this ingestion

← Up to [Patent Office Portal Sync & Data Ingestion](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/)
