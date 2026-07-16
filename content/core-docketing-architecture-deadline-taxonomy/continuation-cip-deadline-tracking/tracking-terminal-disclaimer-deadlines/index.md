---
title: "Tracking Terminal Disclaimer Deadlines"
description: "How a docketing system flags obviousness-type double patenting Office actions and tracks the terminal disclaimer response window under 37 CFR § 1.321 — the common-ownership condition, the reference-patent term tie, and the deadlines that follow."
slug: tracking-terminal-disclaimer-deadlines
type: reference
breadcrumb: "Tracking Terminal Disclaimer Deadlines"
datePublished: 2026-07-16
dateModified: 2026-07-16
---

# Tracking Terminal Disclaimer Deadlines

A terminal disclaimer deadline is the response window that opens when an examiner rejects claims for obviousness-type double patenting (ODP) and the applicant elects to overcome it by disclaiming the terminal portion of the later patent's term under 37 CFR § 1.321. The disclaimer is not a standalone filing on its own clock — it rides the ordinary Office-action response period — so a docketing system must recognize the ODP trigger, open the response window, and attach a distinct terminal-disclaimer sub-task with the correct reference patent and the common-ownership condition baked in.

This procedure sits under [Continuation & CIP Deadline Tracking](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/continuation-cip-deadline-tracking/), because ODP rejections are overwhelmingly a continuing-application phenomenon: a child's claims are frequently not patentably distinct from the parent's. It is the operational counterpart to the strategic term analysis owned by [Patent Term Adjustment Calculation](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/patent-term-adjustment-calculation/), since a terminal disclaimer caps the very term that PTA tries to extend.

## What a Terminal Disclaimer Actually Deadlines

A terminal disclaimer does two legally distinct things, and a docket that models only one of them will misreport risk. First, it disclaims the terminal portion of the disclaiming patent's term so the patent expires no later than a referenced patent — the "term tie." Second, [37 CFR § 1.321(c)](https://www.ecfr.gov/current/title-37/section-1.321) requires the disclaimer to include a provision that the patent is enforceable only for and during the period the disclaiming patent and the referenced patent are **commonly owned**. That common-ownership condition is a continuing obligation, not a one-time check at filing: if ownership of the two patents diverges later, the disclaimed patent becomes unenforceable for the disclaimed term.

The deadline the docket tracks, however, is neither of those — it is the response window on the ODP-rejecting Office action. Under 37 CFR § 1.134 the shortened statutory period is typically three months, extendable to the six-month statutory maximum under [37 CFR § 1.136(a)](https://www.ecfr.gov/current/title-37/section-1.136) on payment of tiered extension fees. Filing the terminal disclaimer is one acceptable response to an ODP rejection; the examination framework is set out in [MPEP § 804](https://www.uspto.gov/web/offices/pac/mpep/s804.html) and § 804.02. A disclaimer filed after the response window lapses does not just risk a late fee — it risks abandonment of the application.

## Flagging the ODP-Triggering Office Action

The docketing challenge is detection. An ODP rejection arrives inside an ordinary Office action, distinguished only by its rejection basis, so the ingestion layer must classify the action's rejection codes, not just record that "an Office action was mailed." A double-patenting rejection carries a recognizable signature — a rejection type of "double patenting," a reference to a co-owned patent or application, and language distinguishing statutory (same-invention) from non-statutory (obviousness-type) grounds. Only the non-statutory, obviousness-type variety is curable by a terminal disclaimer; a statutory § 101 same-invention double-patenting rejection cannot be disclaimed away and must be met by amendment.

<svg viewBox="0 0 900 470" role="img" aria-labelledby="td-title td-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="td-title">Terminal disclaimer deadline flow from an ODP-triggering Office action</title>
  <desc id="td-desc">An Office action is ingested and its rejection basis classified. If the rejection is statutory same-invention double patenting it routes to an amendment path and no terminal disclaimer is possible. If it is non-statutory obviousness-type double patenting, the system opens the response window under 37 CFR 1.134, three months and extendable to six under 1.136(a), and attaches a terminal-disclaimer sub-task. The sub-task requires selecting the correct reference patent, asserting the common-ownership condition under 37 CFR 1.321(c), and paying the section 1.321 fee. On filing, the disclaimed patent's expiry is capped at the reference patent's expiration date, overriding any patent term adjustment. A footer notes that common ownership is a continuing condition: if ownership later diverges the disclaimed term becomes unenforceable.</desc>
  <defs>
    <marker id="td-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <!-- office action intake -->
  <rect x="330" y="24" width="240" height="58" rx="11" fill="var(--ink,#1f3a68)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="450" y="48" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--paper,#fbfaf6)">Office action ingested</text>
  <text x="450" y="66" text-anchor="middle" font-size="9.5" fill="var(--paper,#fbfaf6)" fill-opacity="0.85">classify rejection basis</text>
  <path d="M450 82L450 116" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#td-arrow)"/>
  <!-- classifier diamond as decision box -->
  <rect x="330" y="118" width="240" height="52" rx="10" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5"/>
  <text x="450" y="140" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">Double-patenting rejection?</text>
  <text x="450" y="157" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">statutory vs. non-statutory</text>
  <!-- branch to statutory (left) -->
  <path d="M330 144L150 144L150 180" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5" marker-end="url(#td-arrow)"/>
  <text x="240" y="136" text-anchor="middle" font-size="9" font-weight="600" fill="currentColor" fill-opacity="0.8">statutory &#167;101</text>
  <rect x="40" y="182" width="220" height="62" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="150" y="206" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">Amendment path</text>
  <text x="150" y="223" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">no disclaimer possible;</text>
  <text x="150" y="236" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">same-invention claims</text>
  <!-- branch to non-statutory (down) -->
  <path d="M450 170L450 204" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#td-arrow)"/>
  <text x="562" y="192" text-anchor="middle" font-size="9" font-weight="600" fill="currentColor" fill-opacity="0.8">non-statutory (ODP)</text>
  <!-- response window -->
  <rect x="300" y="206" width="300" height="66" rx="11" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5"/>
  <circle cx="326" cy="232" r="12" fill="var(--teal,#2e6f7a)"/>
  <text x="326" y="237" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">1</text>
  <text x="462" y="230" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">Open response window</text>
  <text x="462" y="247" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">37 CFR 1.134: 3 mo, extendable</text>
  <text x="462" y="260" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">to 6 mo under 1.136(a)</text>
  <path d="M450 272L450 300" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#td-arrow)"/>
  <!-- terminal disclaimer sub-task -->
  <rect x="300" y="302" width="300" height="72" rx="11" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5"/>
  <circle cx="326" cy="330" r="12" fill="var(--plum,#6a3a72)"/>
  <text x="326" y="335" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">2</text>
  <text x="462" y="326" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">Terminal-disclaimer sub-task</text>
  <text x="462" y="343" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">reference patent + common-ownership</text>
  <text x="462" y="356" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.78">condition (1.321(c)) + &#167;1.321 fee</text>
  <path d="M600 338L662 338" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" marker-end="url(#td-arrow)"/>
  <!-- term cap outcome -->
  <rect x="664" y="302" width="196" height="72" rx="11" fill="var(--ink,#1f3a68)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.6"/>
  <text x="762" y="328" text-anchor="middle" font-size="11" font-weight="700" fill="var(--paper,#fbfaf6)">Expiry capped</text>
  <text x="762" y="345" text-anchor="middle" font-size="9" fill="var(--paper,#fbfaf6)" fill-opacity="0.85">at reference patent date;</text>
  <text x="762" y="358" text-anchor="middle" font-size="9" fill="var(--paper,#fbfaf6)" fill-opacity="0.85">overrides earned PTA</text>
  <!-- footer -->
  <rect x="40" y="402" width="820" height="52" rx="10" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="5 4"/>
  <text x="450" y="424" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">Common ownership is a CONTINUING condition under 37 CFR &#167; 1.321(c)</text>
  <text x="450" y="443" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.8">if ownership of the two patents later diverges, the disclaimed term becomes unenforceable</text>
</svg>

For the docket, the mapping of raw USPTO rejection metadata onto a canonical, classifiable event is owned by the [USPTO Data Schema Mapping](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/uspto-data-schema-mapping/) layer; this page assumes a normalized action arrives with a structured rejection list.

## Tracking the Response Window and the Disclaimer Sub-Task

Once an ODP action is classified, the system opens two linked items. The **response deadline** is the standard shortened statutory period computed from the Office-action mail date, subject to the weekend/holiday forward shift under [37 CFR § 1.7(a)](https://www.ecfr.gov/current/title-37/section-1.7). The **terminal-disclaimer sub-task** does not have its own statutory clock — it must be completed within that same response window — but it carries its own checklist: identify the correct reference patent or application, confirm common ownership, prepare the disclaimer statement, and pay the § 1.321 fee. Docketing the two separately matters because the response can be satisfied other ways (argument, amendment), and only if the disclaimer route is chosen does the reference-patent selection become a term-defining decision.

The reference patent is the most error-prone field. Disclaiming against the wrong patent ties the child's expiry to the wrong date, and because the disclaimer is recorded against the granted patent, correcting it later is a formal petition, not an edit. The docket should therefore store the reference patent as a validated foreign key into the same family graph tracked by [Continuation & CIP Deadline Tracking](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/continuation-cip-deadline-tracking/), and refuse to close the sub-task until the reference is confirmed commonly owned.

```python
from __future__ import annotations

from datetime import date
from zoneinfo import ZoneInfo

from dateutil.relativedelta import relativedelta
from pydantic import BaseModel, Field

US_EASTERN = ZoneInfo("America/New_York")


class ODPResponseWindow(BaseModel):
    """Response window opened by an obviousness-type double patenting action,
    with an attached terminal-disclaimer sub-task under 37 CFR 1.321."""
    application_number: str
    office_action_mail_date: date
    reference_patent_number: str = Field(pattern=r"^\d{7,8}$")
    commonly_owned: bool                 # 37 CFR 1.321(c) condition, verified upstream
    reference_patent_expiry: date        # the term the disclaimer will tie to

    def statutory_due_date(self) -> date:
        """Shortened statutory period: 3 months under 37 CFR 1.134."""
        return self.office_action_mail_date + relativedelta(months=3)

    def maximum_due_date(self) -> date:
        """Absolute 6-month statutory maximum under 37 CFR 1.136(a)."""
        return self.office_action_mail_date + relativedelta(months=6)

    def disclaimer_blocked_reason(self) -> str | None:
        """Return why the terminal-disclaimer sub-task cannot be closed, if any.

        The disclaimer is only valid while the two patents are commonly owned
        (1.321(c)); an uncommon-ownership disclaimer is unenforceable for the
        disclaimed term, so the docket must not let the task close without it.
        """
        if not self.commonly_owned:
            return "reference patent is not commonly owned (37 CFR 1.321(c))"
        return None

    def capped_expiry(self, uncapped_expiry: date) -> date:
        """A terminal disclaimer caps expiry at the reference patent's date,
        overriding any patent term adjustment reflected in uncapped_expiry."""
        return min(uncapped_expiry, self.reference_patent_expiry)
```

The `disclaimer_blocked_reason` method is the guardrail: the sub-task cannot be marked complete while common ownership is unproven, because § 1.321(c) makes that condition a validity requirement, not a formality. The `capped_expiry` method encodes the term tie — it takes the minimum of the PTA-adjusted expiry and the reference patent's date — so the docket's projected expiry always reflects the disclaimer's ceiling.

**Operational Action:** On any ODP-classified Office action, open the response deadline and a blocking terminal-disclaimer sub-task keyed to a validated reference patent. Do not allow the sub-task to close until common ownership is confirmed, and re-derive projected expiry as the minimum of PTA-adjusted term and the reference patent's expiration.

## Post-Filing: Common Ownership as a Living Condition

The deadline work does not end when the disclaimer is filed. Because common ownership is a continuing condition, an assignment that later separates the two patents can strip the disclaimed patent of enforceability for the disclaimed term. A mature docketing system therefore keeps a standing watch on the ownership of any patent tied by a terminal disclaimer, re-checking on every recorded assignment event against either patent. This is a compliance signal for [Patent Term Adjustment Calculation](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/patent-term-adjustment-calculation/) as well: a patent whose disclaimer cap sits below its PTA-adjusted expiry has term it cannot actually enforce, and that gap should be visible to portfolio review.

**Operational Action:** Register every terminal-disclaimer-linked patent pair in a standing ownership watch and re-evaluate the common-ownership condition on each assignment event, flagging any divergence as a term-enforceability risk rather than a closed matter.

## Frequently Asked Questions

<details>
<summary>Does filing a terminal disclaimer have its own deadline separate from the Office action?</summary>
<div class="details-body">
No. When a terminal disclaimer is filed to overcome an obviousness-type double patenting rejection, it must be filed within the response window of the Office action that raised the rejection — the shortened statutory period under 37 CFR § 1.134, extendable to six months under § 1.136(a). It has no independent clock. The docket should track the response deadline as the governing date and attach the disclaimer as a sub-task that must be completed inside it.
</div>
</details>

<details>
<summary>Can a terminal disclaimer overcome a statutory same-invention double-patenting rejection?</summary>
<div class="details-body">
No. A terminal disclaimer only cures non-statutory, obviousness-type double patenting. A statutory same-invention double-patenting rejection under 35 U.S.C. § 101 means the claims are drawn to the identical invention and must be met by amendment or cancellation, not a disclaimer. That is why the docketing classifier must distinguish the two rejection bases; routing a statutory rejection to a disclaimer sub-task would waste the response window.
</div>
</details>

<details>
<summary>What happens to the disclaimer if the two patents stop being commonly owned?</summary>
<div class="details-body">
Under 37 CFR § 1.321(c) a terminal disclaimer over another patent is enforceable only for the period the two patents are commonly owned. If a later assignment separates ownership, the disclaimed patent becomes unenforceable for the disclaimed term. A docketing system should keep a standing watch on ownership of any terminal-disclaimer-linked pair and flag a divergence as a term-enforceability risk, because the condition is continuing rather than checked only at filing.
</div>
</details>

<details>
<summary>Does a terminal disclaimer erase patent term adjustment the application earned?</summary>
<div class="details-body">
Effectively yes for the disclaimed portion. The disclaimer caps the patent's expiry at the referenced patent's expiration date, so any patent term adjustment that would have pushed expiry past that date is unenforceable. The docket should compute projected expiry as the minimum of the PTA-adjusted date and the reference patent's date, and surface the difference so reviewers can see term that was earned but disclaimed away.
</div>
</details>

## Related

- [Continuation & CIP Deadline Tracking](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/continuation-cip-deadline-tracking/) — the family context in which ODP rejections arise.
- [Patent Term Adjustment Calculation](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/patent-term-adjustment-calculation/) — the term the disclaimer cap overrides.
- [USPTO Data Schema Mapping](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/uspto-data-schema-mapping/) — normalizing raw rejection metadata into a classifiable event.

↑ Back to [Continuation & CIP Deadline Tracking](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/continuation-cip-deadline-tracking/)

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "Track terminal disclaimer deadlines for double-patenting rejections",
  "description": "Flag obviousness-type double patenting Office actions and track the terminal disclaimer response window, common-ownership condition, and reference-patent term tie under 37 CFR 1.321.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Classify the rejection basis", "text": "On ingestion, classify the Office action's rejection codes and separate statutory same-invention double patenting, which needs amendment, from non-statutory obviousness-type double patenting, which a terminal disclaimer can cure."},
    {"@type": "HowToStep", "position": 2, "name": "Open the response window", "text": "For an obviousness-type rejection open the shortened statutory period under 37 CFR 1.134 computed from the mail date, extendable to six months under 1.136(a), with the weekend and holiday shift under 1.7(a)."},
    {"@type": "HowToStep", "position": 3, "name": "Attach the disclaimer sub-task", "text": "Attach a blocking terminal-disclaimer sub-task keyed to a validated reference patent, the common-ownership condition under 37 CFR 1.321(c), and the section 1.321 fee, to be completed inside the response window."},
    {"@type": "HowToStep", "position": 4, "name": "Cap and watch the term", "text": "Cap projected expiry at the reference patent's expiration date, overriding earned PTA, and keep a standing ownership watch because common ownership is a continuing condition of enforceability."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "Does filing a terminal disclaimer have its own deadline separate from the Office action?", "acceptedAnswer": {"@type": "Answer", "text": "No. A terminal disclaimer filed to overcome an obviousness-type double patenting rejection must be filed within the response window of the Office action that raised the rejection — the shortened statutory period under 37 CFR 1.134, extendable to six months under 1.136(a). It has no independent clock, so the docket tracks the response deadline and attaches the disclaimer as a sub-task completed inside it."}},
    {"@type": "Question", "name": "Can a terminal disclaimer overcome a statutory same-invention double-patenting rejection?", "acceptedAnswer": {"@type": "Answer", "text": "No. A terminal disclaimer only cures non-statutory obviousness-type double patenting. A statutory same-invention rejection under 35 U.S.C. 101 means the claims are drawn to the identical invention and must be met by amendment or cancellation, which is why the docketing classifier must distinguish the two rejection bases."}},
    {"@type": "Question", "name": "What happens to the disclaimer if the two patents stop being commonly owned?", "acceptedAnswer": {"@type": "Answer", "text": "Under 37 CFR 1.321(c) a terminal disclaimer over another patent is enforceable only while the two patents are commonly owned. If a later assignment separates ownership, the disclaimed patent becomes unenforceable for the disclaimed term, so a docketing system should keep a standing watch on ownership of any disclaimer-linked pair and flag divergence as a term-enforceability risk."}},
    {"@type": "Question", "name": "Does a terminal disclaimer erase patent term adjustment the application earned?", "acceptedAnswer": {"@type": "Answer", "text": "Effectively yes for the disclaimed portion. The disclaimer caps expiry at the referenced patent's expiration date, so any patent term adjustment beyond that date is unenforceable. The docket should compute projected expiry as the minimum of the PTA-adjusted date and the reference patent's date and surface the difference as term that was earned but disclaimed away."}}
  ]
}
</script>
