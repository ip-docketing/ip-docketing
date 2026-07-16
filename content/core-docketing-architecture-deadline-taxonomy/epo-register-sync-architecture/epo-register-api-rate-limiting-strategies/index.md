---
title: EPO Register API Rate Limiting Strategies
description: How to keep EPO OPS register sync inside the X-Throttling-Control per-service quotas and weekly fair-use volume cap — jittered backoff, tier routing, and audit-safe fallback.
slug: epo-register-api-rate-limiting-strategies
type: reference
breadcrumb: EPO Register API Rate Limiting Strategies
datePublished: 2025-11-18
dateModified: 2026-07-02
---

# EPO Register API Rate Limiting Strategies

EPO Register API rate limiting is the discipline of pacing register queries against the European Patent Office Open Patent Services (OPS) so that a docketing sync never trips the office's per-service request quotas or its weekly fair-use volume cap — because a throttled or blocked OPS account silently stops the status updates that statutory deadlines depend on. This page specifies the exact throttling signals OPS returns, a single reference client that honours them, the failure modes unique to the register service, and how the pacing layer sits inside the broader [EPO Register Sync Architecture](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/epo-register-sync-architecture/).

## Technical Specification: How OPS Actually Throttles

OPS does not expose the `X-RateLimit-*` family that many REST APIs use. Its throttling contract is published in the *OPS version 3.2 documentation* and the accompanying [fair-use policy](https://www.epo.org/en/searching-for-patents/data/web-services/ops), and it works on two independent axes that a docketing client must track separately:

**1. Per-minute, per-service request quotas — signalled by `X-Throttling-Control`.** Every OPS response carries this header. Its shape is a system status word followed by a per-service breakdown:

```
X-Throttling-Control: busy (images=green:200, inpadoc=green:60, other=green:1000, retrieval=green:200, search=green:10)
```

- The leading word (`idle`, `busy`, or `overloaded`) is the whole-system state.
- Each service — `images`, `inpadoc`, `other`, `retrieval`, `search` — reports a colour (`green`, `yellow`, `red`) and an integer. The integer is the number of requests that service will accept in the **next 60 seconds**. Register bibliographic and legal-status pulls fall under the `retrieval` bucket; some register event queries fall under `other`. A `yellow` or `red` colour means the client must slow that specific service immediately, even while other services stay `green`.

**2. A weekly fair-use volume quota — measured in bytes, not requests.** A registered free account is capped at roughly 4 GB of downloaded data per rolling week; paid tiers raise the ceiling. This axis is invisible in per-request headers — you only learn you have exhausted it when OPS returns `HTTP 403` with a `<fault>` payload citing the fair-use policy. Bulk register audits blow through the volume cap long before they hit any per-minute limit, so a byte counter is as important as a request counter.

When the per-minute quota is exceeded OPS returns `HTTP 403` (`SERVER.DeveloperMessage: quota exceeded`); when the whole system is `overloaded` it returns `HTTP 503` with a `Retry-After` header (seconds). Treating `Retry-After` as authoritative and never overriding it is a compliance requirement under [RFC 6585 §4](https://datatracker.ietf.org/doc/html/rfc6585#section-4) — ignoring it invites an IP-level temporary block that halts every docket, not just the offending query.

<svg viewBox="0 0 780 462" role="img" aria-labelledby="ops-throttle-title ops-throttle-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="ops-throttle-title">The two independent axes of EPO OPS throttling and the client pacing gate</title>
  <desc id="ops-throttle-desc">Axis one is the per-minute, per-service quota signalled by the X-Throttling-Control header: a colour ladder for the retrieval bucket that degrades green to yellow to red, where red returns HTTP 403. Axis two is the weekly fair-use volume measured in bytes, a gauge filling toward a 4 GB cap that also returns HTTP 403 when exceeded. Both axes feed a single client pacing gate that decides between three outcomes: proceed, throttle and back off, or open the circuit breaker and fall back.</desc>
  <defs>
    <marker id="ops-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <!-- ============ AXIS 1 — per-minute per-service colour ladder (top) ============ -->
  <text x="40" y="26" font-size="13" font-weight="700">Axis 1 &#183; per-minute per-service quota &#8212; X-Throttling-Control</text>
  <!-- green cell -->
  <g>
    <rect x="40" y="40" width="206" height="56" rx="10" fill="#2f8f5b" fill-opacity="0.12" stroke="#2f8f5b" stroke-width="2"/>
    <circle cx="63" cy="62" r="7" fill="#2f8f5b"/>
    <text x="80" y="67" font-size="13" font-weight="700" fill="#277a4c">green</text>
    <text x="56" y="86" font-size="11.5" fill="currentColor" fill-opacity="0.7">retrieval=green:200 &#183; proceed</text>
  </g>
  <!-- yellow cell -->
  <g>
    <rect x="278" y="40" width="206" height="56" rx="10" fill="var(--gold-soft,#e0b54a)" fill-opacity="0.18" stroke="var(--gold,#c9962b)" stroke-width="2"/>
    <circle cx="301" cy="62" r="7" fill="var(--gold,#c9962b)"/>
    <text x="318" y="67" font-size="13" font-weight="700" fill="#8f6410">yellow</text>
    <text x="294" y="86" font-size="11.5" fill="currentColor" fill-opacity="0.7">slow this service now</text>
  </g>
  <!-- red cell -->
  <g>
    <rect x="516" y="40" width="210" height="56" rx="10" fill="#b3341f" fill-opacity="0.12" stroke="#b3341f" stroke-width="2"/>
    <circle cx="539" cy="62" r="7" fill="#b3341f"/>
    <text x="556" y="67" font-size="13" font-weight="700" fill="#b3341f">red</text>
    <text x="532" y="86" font-size="11.5" fill="currentColor" fill-opacity="0.7">&#8594; HTTP 403 quota exceeded</text>
  </g>
  <!-- ladder degradation arrows -->
  <g stroke="currentColor" stroke-width="2" fill="none">
    <line x1="250" y1="68" x2="274" y2="68" marker-end="url(#ops-arrow)"/>
    <line x1="488" y1="68" x2="512" y2="68" marker-end="url(#ops-arrow)"/>
  </g>
  <text x="40" y="116" font-size="10.5" fill="currentColor" fill-opacity="0.55">A service degrades left &#8594; right independently of the leading system word</text>
  <!-- ============ AXIS 2 — weekly fair-use volume gauge (left) ============ -->
  <text x="24" y="292" font-size="13" font-weight="700" transform="rotate(-90 24 292)" text-anchor="middle">Axis 2 &#183; weekly fair-use volume (bytes)</text>
  <!-- gauge track -->
  <rect x="44" y="150" width="44" height="280" rx="6" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.5"/>
  <!-- current fill ~62% -->
  <rect x="44" y="256" width="44" height="174" rx="6" fill="#2f8f5b" fill-opacity="0.28" stroke="#2f8f5b" stroke-width="1.5"/>
  <!-- 4 GB cap line -->
  <line x1="44" y1="150" x2="88" y2="150" stroke="#b3341f" stroke-width="2.5"/>
  <text x="98" y="147" font-size="11.5" font-weight="600" fill="#b3341f">4 GB weekly cap &#8594; HTTP 403</text>
  <!-- 80% alert line -->
  <line x1="44" y1="206" x2="88" y2="206" stroke="var(--gold,#c9962b)" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="98" y="203" font-size="11" fill="#8f6410">80% alert &#8212; pause bulk audits</text>
  <text x="98" y="260" font-size="11" fill="currentColor" fill-opacity="0.7">current &#8776; 62% of cap</text>
  <text x="98" y="428" font-size="11" fill="currentColor" fill-opacity="0.55">0 bytes &#183; rolling-week start</text>
  <!-- ============ converging connectors into the gate ============ -->
  <g stroke="currentColor" stroke-width="2" fill="none">
    <!-- axis 1 down into gate top -->
    <path d="M383 96 V250" marker-end="url(#ops-arrow)"/>
    <!-- axis 2 right into gate left -->
    <path d="M88 322 H300" marker-end="url(#ops-arrow)"/>
  </g>
  <!-- ============ client pacing gate (centre) ============ -->
  <g>
    <rect x="300" y="252" width="204" height="104" rx="12" fill="var(--paper-2,#f3eedf)" fill-opacity="0.7" stroke="currentColor" stroke-opacity="0.7" stroke-width="2"/>
    <text x="402" y="286" text-anchor="middle" font-size="15" font-weight="700">Client pacing gate</text>
    <text x="402" y="308" text-anchor="middle" font-size="11.5" fill="currentColor" fill-opacity="0.72">gate on colour, then count</text>
    <text x="402" y="326" text-anchor="middle" font-size="11.5" fill="currentColor" fill-opacity="0.72">+ meter weekly bytes</text>
    <text x="402" y="345" text-anchor="middle" font-size="10.5" fill="currentColor" fill-opacity="0.5">Retry-After always wins</text>
  </g>
  <!-- gate output fan -->
  <g stroke="currentColor" stroke-width="2" fill="none">
    <path d="M504 304 C524 304 522 239 536 239" marker-end="url(#ops-arrow)"/>
    <line x1="504" y1="304" x2="536" y2="304" marker-end="url(#ops-arrow)"/>
    <path d="M504 304 C524 304 522 371 536 371" marker-end="url(#ops-arrow)"/>
  </g>
  <!-- ============ three outcomes (right) ============ -->
  <g>
    <rect x="540" y="211" width="212" height="56" rx="10" fill="#2f8f5b" fill-opacity="0.12" stroke="#2f8f5b" stroke-width="2"/>
    <text x="556" y="238" font-size="13.5" font-weight="700" fill="#277a4c">Proceed</text>
    <text x="556" y="256" font-size="11" fill="currentColor" fill-opacity="0.72">colour green &#183; bytes &lt; cap</text>
  </g>
  <g>
    <rect x="540" y="279" width="212" height="56" rx="10" fill="var(--gold-soft,#e0b54a)" fill-opacity="0.18" stroke="var(--gold,#c9962b)" stroke-width="2"/>
    <text x="556" y="306" font-size="13.5" font-weight="700" fill="#8f6410">Throttle &#183; back off</text>
    <text x="556" y="324" font-size="11" fill="currentColor" fill-opacity="0.72">yellow/red or Retry-After</text>
  </g>
  <g>
    <rect x="540" y="347" width="212" height="56" rx="10" fill="#b3341f" fill-opacity="0.12" stroke="#b3341f" stroke-width="2"/>
    <text x="556" y="374" font-size="13.5" font-weight="700" fill="#b3341f">Circuit-break</text>
    <text x="556" y="392" font-size="11" fill="currentColor" fill-opacity="0.72">repeat 403/503 &#8594; fallback</text>
  </g>
</svg>

## Minimal Reproducible Implementation

The reference client parses `X-Throttling-Control`, paces the `retrieval` bucket, respects server-directed backoff, and opens a circuit breaker on unrecoverable errors. It uses Python 3.11+ syntax with explicit type annotations.

```python
import re
import time
import random
import logging
import requests

logger = logging.getLogger("epo_ops_register_sync")

# Matches "retrieval=green:200" style tokens inside X-Throttling-Control.
_SERVICE_RE = re.compile(r"(\w+)=(green|yellow|red):(\d+)")


def parse_throttle(header: str | None) -> tuple[str, dict[str, tuple[str, int]]]:
    """Return (system_status, {service: (colour, requests_next_minute)})."""
    if not header:
        return "unknown", {}
    status = header.split("(", 1)[0].strip().lower()
    services = {m[1]: (m[2], int(m[3])) for m in _SERVICE_RE.finditer(header)}
    return status, services


class EPORegisterRateLimiter:
    def __init__(self, base_delay: float = 1.0, max_retries: int = 5,
                 service: str = "retrieval") -> None:
        self.base_delay = base_delay
        self.max_retries = max_retries
        self.service = service              # register pulls use the retrieval bucket
        self.circuit_open_until: float | None = None

    def _backoff(self, attempt: int, retry_after: str | None) -> float:
        # Server-directed Retry-After always wins (RFC 6585 §4).
        if retry_after and retry_after.isdigit():
            return float(retry_after)
        # Full-jitter exponential backoff to avoid synchronised retry storms.
        window = self.base_delay * (2 ** attempt)
        return window + random.uniform(0, window)

    def fetch_register(self, application_number: str, token: str) -> dict:
        if self.circuit_open_until and time.time() < self.circuit_open_until:
            raise RuntimeError("Circuit open: EPO OPS temporarily unavailable")

        url = (
            "https://ops.epo.org/3.2/rest-services/register/application/"
            f"epodoc/{application_number}/biblio"
        )
        headers = {"Accept": "application/json", "Authorization": f"Bearer {token}"}

        for attempt in range(self.max_retries):
            try:
                resp = requests.get(url, headers=headers, timeout=12)
                status, services = parse_throttle(resp.headers.get("X-Throttling-Control"))
                colour, remaining = services.get(self.service, ("green", 999))

                # Proactively yield when our bucket is amber/red or nearly drained.
                if colour != "green" or remaining <= 5:
                    logger.warning("Throttle pressure: %s=%s:%s (system %s)",
                                   self.service, colour, remaining, status)
                    time.sleep(self._backoff(attempt, None))
                    continue

                if resp.status_code == 200:
                    return resp.json()
                if resp.status_code in (403, 429, 503):
                    # 403 here is a per-minute or fair-use quota rejection.
                    delay = self._backoff(attempt, resp.headers.get("Retry-After"))
                    logger.info("Quota rejection %s; backing off %.2fs (try %d/%d)",
                                resp.status_code, delay, attempt + 1, self.max_retries)
                    time.sleep(delay)
                    continue
                resp.raise_for_status()
            except requests.exceptions.Timeout:
                time.sleep(self._backoff(attempt, None))
            except requests.exceptions.RequestException as exc:
                self.circuit_open_until = time.time() + 300  # 5-minute circuit break
                logger.critical("Circuit breaker tripped: %s", exc)
                raise

        raise RuntimeError(f"Max retries exceeded for {application_number}")
```

Register requests must be classified by statutory urgency *before* they reach this client, so a deadline-critical pull is never starved by a background portfolio audit. Encode the tiers as version-controlled config rather than inline constants:

```yaml
# epo_ops_request_tiers.yaml
# Source: EPO OPS 3.2 fair-use policy (per-minute + weekly volume quotas).
# https://www.epo.org/en/searching-for-patents/data/web-services/ops
tiers:
  critical:            # opposition, EPC Rule 71(3) grant, renewal grace windows
    max_per_minute: 20
    retry_immediately_on_403: true
  standard:            # routine legal-status and family checks
    max_per_minute: 40
    queue_backed: true
  bulk:                # historical audits, reconciliation — off-peak only
    window_cet: "18:00-07:00"
    max_per_minute: 12
    counts_against_weekly_volume: true
```

## Known Gotchas & Compliance Traps

- **`HTTP 403` mistaken for an auth failure.** A 403 from OPS is far more often a per-minute or weekly-volume quota rejection than a bad token. Parse the `<fault>` body: a `quota exceeded` / fair-use message means *back off*, not *re-authenticate*. Blindly refreshing the OAuth token on 403 produces a retry storm that accelerates the block.
- **Concurrent workers sharing one account, not one limiter.** OPS quotas are enforced per account, so several worker processes each running their own `EPORegisterRateLimiter` will collectively overshoot `retrieval` while each believes it is compliant. Enforce a single distributed counter (e.g. a Redis token bucket keyed by service) across every node before any request leaves the pool.
- **Weekly volume exhaustion masquerading as an outage.** Because the fair-use cap is byte-based, a week of large biblio payloads can trip a persistent 403 that looks like an EPO incident. Meter downloaded bytes per rolling week and alert at ~80% of the tier ceiling; route bulk reconciliation to off-peak windows so it never competes with deadline-critical pulls.
- **Ignoring the service colour and reading only the count.** A `retrieval=yellow:200` still reports 200 requests remaining, but yellow signals the system is degrading that service — continuing at full rate is how a client walks straight into `red` and then a 503. Gate on colour first, count second.

## Integration Point

This pacing layer is the ingestion valve for the parent [EPO Register Sync Architecture](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/epo-register-sync-architecture/): it sits between the OAuth client-credentials flow and the schema-normalization stage, so every throttle event, retry, and quota rejection is captured before payloads reach the deterministic rule engine. The backoff mathematics here are the register-specific application of the general pattern documented in [Implementing Exponential Backoff for Patent APIs](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/wipo-api-async-polling-patterns/implementing-exponential-backoff-for-patent-apis/), and the same full-jitter discipline underpins the [WIPO API Async Polling Patterns](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/wipo-api-async-polling-patterns/) used elsewhere in the pipeline.

When retries are exhausted the client must degrade without losing data or compliance traceability. Serve the last-known-good register state from cache flagged `sync_status: STALE`, push those records to a paralegal review queue with explicit deadline warnings, and — for repeated register unavailability — hand off to the [EPO Register Headless Browser Fallback](https://www.ip-docketing.com/patent-office-portal-sync-data-ingestion/epo-register-headless-browser-fallback/) path rather than hammering the throttled API. Every rate-limit event, retry, and fallback trigger is written to an append-only audit trail governed by the [Security & Access Control Boundaries](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/) that decide who may read or override a stale deadline, and the whole degradation sequence follows the [Patent Docket Fallback Routing System](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/building-a-fallback-routing-system-for-patent-dockets/). Debugging starts from those logs — parse the throttle headers alongside request IDs, for example `grep -E "(X-Throttling-Control|Retry-After|status_code)" /var/log/epo_sync/*.log`. Never suppress a `403`/`503` or mask a retry failure in production logs; doing so obscures the root-cause record a statutory-deadline dispute will demand.

## Frequently Asked Questions

<details>
<summary>Which X-Throttling-Control service bucket do register queries count against?</summary>
<div class="details-body">
Register bibliographic and legal-status retrievals fall under the <code>retrieval</code> bucket; some event-list queries are billed against <code>other</code>. Read the colour and integer for that specific service rather than the leading system word — a <code>busy</code> system can still serve <code>retrieval=green:200</code>, and an <code>idle</code> system can still show <code>retrieval=yellow</code> if you have been hammering that one endpoint.
</div>
</details>

<details>
<summary>Why am I getting HTTP 403 when my OAuth token is valid?</summary>
<div class="details-body">
On OPS a 403 usually means a quota rejection, not an authentication failure. Parse the <code>&lt;fault&gt;</code> body: a per-minute overshoot or a weekly fair-use (volume) breach both return 403. Back off and, for volume breaches, pause bulk traffic until the rolling week resets — do not refresh the token in a loop, which only accelerates an IP block.
</div>
</details>

<details>
<summary>How do I stay inside the weekly fair-use volume cap during a large portfolio audit?</summary>
<div class="details-body">
Meter downloaded bytes per rolling week, not just request counts. Schedule bulk audits in the off-peak CET window, request only the biblio sections you need, and cache aggressively so repeated status checks do not re-download unchanged payloads. Alert at roughly 80% of your tier's volume ceiling so an audit can be paused before it triggers a persistent 403.
</div>
</details>

<details>
<summary>Should a distributed docketing deployment share one rate limiter?</summary>
<div class="details-body">
Yes. OPS enforces quotas per account, so per-process limiters collectively overshoot. Use a shared token bucket (for example Redis keyed by <code>service</code>) that every worker decrements before sending a request, so the whole deployment paces as a single client against the <code>retrieval</code> and <code>other</code> buckets.
</div>
</details>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to keep an EPO OPS register sync inside its rate limits",
  "description": "Pace EPO Open Patent Services register queries against the X-Throttling-Control per-service quotas and the weekly fair-use volume cap without triggering a block.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Parse X-Throttling-Control", "text": "Read the system status and the colour and per-minute count for the retrieval bucket on every response."},
    {"@type": "HowToStep", "position": 2, "name": "Gate on colour then count", "text": "Yield when the retrieval service is yellow or red, or when the remaining per-minute count is near zero."},
    {"@type": "HowToStep", "position": 3, "name": "Honour Retry-After with jittered backoff", "text": "On 403, 429, or 503 use the server Retry-After value, otherwise apply full-jitter exponential backoff."},
    {"@type": "HowToStep", "position": 4, "name": "Meter weekly volume", "text": "Count downloaded bytes per rolling week and pause bulk audits before the fair-use cap triggers a persistent 403."},
    {"@type": "HowToStep", "position": 5, "name": "Fail closed to cache and audit", "text": "On exhausted retries, serve last-known-good state flagged STALE, route to paralegal review, and log every event to an append-only trail."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "Which X-Throttling-Control service bucket do register queries count against?", "acceptedAnswer": {"@type": "Answer", "text": "Register bibliographic and legal-status retrievals fall under the retrieval bucket; some event-list queries are billed against other. Read the colour and integer for that specific service rather than the leading system status word."}},
    {"@type": "Question", "name": "Why am I getting HTTP 403 when my OAuth token is valid?", "acceptedAnswer": {"@type": "Answer", "text": "On OPS a 403 is usually a quota rejection, not an auth failure. A per-minute overshoot or a weekly fair-use volume breach both return 403 with a fault body. Back off rather than refreshing the token in a loop, which accelerates an IP block."}},
    {"@type": "Question", "name": "How do I stay inside the weekly fair-use volume cap during a large portfolio audit?", "acceptedAnswer": {"@type": "Answer", "text": "Meter downloaded bytes per rolling week, schedule bulk audits off-peak, request only needed biblio sections, cache unchanged payloads, and alert at about 80 percent of the tier volume ceiling so audits can be paused before a persistent 403."}},
    {"@type": "Question", "name": "Should a distributed docketing deployment share one rate limiter?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. OPS quotas are enforced per account, so per-process limiters overshoot. Use a shared token bucket keyed by service so every worker paces as a single client against the retrieval and other buckets."}}
  ]
}
</script>
