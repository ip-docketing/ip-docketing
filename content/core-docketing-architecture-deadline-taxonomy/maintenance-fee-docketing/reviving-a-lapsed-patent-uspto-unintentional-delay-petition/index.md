---
title: "Reviving a Lapsed Patent: USPTO Unintentional-Delay Petition"
description: "The decision path for reviving a US patent that expired for non-payment of a maintenance fee — the unintentional-delay standard of 35 U.S.C. § 41(c) and 37 CFR § 1.378, the required fee and statement, timing, and the intervening-rights caveat."
slug: reviving-a-lapsed-patent-uspto-unintentional-delay-petition
type: reference
breadcrumb: "Reviving a Lapsed Patent: USPTO Unintentional-Delay Petition"
datePublished: 2026-07-16
dateModified: 2026-07-16
---

# Reviving a Lapsed Patent: USPTO Unintentional-Delay Petition

When a US patent expires because a maintenance fee went unpaid through the end of its grace period, it is not gone for good: the owner can petition the USPTO to accept the delayed payment and reinstate the patent, provided the entire delay was unintentional under [35 U.S.C. § 41(c)](https://www.law.cornell.edu/uscode/text/35/41) and [37 CFR § 1.378](https://www.ecfr.gov/current/title-37/section-1.378). This page maps that path as a decision tree — confirming the lapse, meeting the unintentional standard, assembling the petition, and understanding the intervening-rights consequences of a grant — so a docketing team knows exactly what a "lapsed" status triggers.

Revival is a recovery mechanism, not a routine payment, and it changes both who is responsible and what rights the reinstated patent carries. This page is the escape path referenced by the [Maintenance Fee Docketing](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/maintenance-fee-docketing/) specification, and it applies once the effective grace deadline computed in [USPTO Maintenance Fee Grace-Period Calculation](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/maintenance-fee-docketing/uspto-maintenance-fee-grace-period-calculation/) has passed unpaid.

<svg viewBox="0 0 900 610" role="img" aria-labelledby="rev-title rev-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="rev-title">Decision tree for reviving a lapsed US patent by unintentional-delay petition</title>
  <desc id="rev-desc">The tree begins with a lapsed patent whose grace period closed with the fee unpaid. A first decision asks whether the entire delay was unintentional; if no, there is no relief under 37 CFR 1.378 and the branch ends. If yes, the next step is to file a 1.378 petition containing the required maintenance fee under 37 CFR 1.20(e) to (g), the petition fee under 37 CFR 1.17(m), and a statement that the delay was unintentional. A second decision asks whether the USPTO is satisfied the delay was unintentional. If it needs more information, the office requests further information and the petitioner resubmits. If satisfied, the petition is granted and the patent is reinstated, subject to the intervening rights of third parties under 35 U.S.C. 41(c)(2). If not satisfied, the petition is dismissed and the petitioner may file a petition for reconsideration under 37 CFR 1.378(c).</desc>
  <defs>
    <marker id="rev-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <rect x="330" y="28" width="240" height="60" rx="12" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <circle cx="358" cy="58" r="13" fill="var(--ink,#1f3a68)"/>
  <text x="358" y="63" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">1</text>
  <text x="382" y="52" font-size="13" font-weight="600" fill="currentColor">Patent lapsed</text>
  <text x="382" y="70" font-size="10" fill="currentColor" fill-opacity="0.72">grace period closed, fee unpaid</text>
  <path d="M450 88L450 120" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.7" marker-end="url(#rev-arrow)"/>
  <rect x="320" y="120" width="260" height="64" rx="12" fill="var(--paper-2,#f3eedf)" stroke="var(--plum,#6a3a72)" stroke-opacity="0.8" stroke-width="1.7"/>
  <text x="450" y="147" text-anchor="middle" font-size="12.5" font-weight="600" fill="currentColor">Was the entire delay</text>
  <text x="450" y="165" text-anchor="middle" font-size="12.5" font-weight="600" fill="currentColor">unintentional?</text>
  <path d="M320 152L250 152" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.6" marker-end="url(#rev-arrow)"/>
  <text x="285" y="144" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">No</text>
  <rect x="40" y="122" width="210" height="60" rx="12" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="145" y="148" text-anchor="middle" font-size="12" font-weight="600" fill="currentColor">No § 1.378 relief</text>
  <text x="145" y="166" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.72">the branch ends here</text>
  <path d="M450 184L450 236" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.7" marker-end="url(#rev-arrow)"/>
  <text x="463" y="214" font-size="9.5" font-weight="700" fill="currentColor">Yes</text>
  <rect x="310" y="236" width="280" height="100" rx="12" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <circle cx="338" cy="266" r="13" fill="var(--teal,#2e6f7a)"/>
  <text x="338" y="271" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">2</text>
  <text x="362" y="262" font-size="12.5" font-weight="700" fill="currentColor">File § 1.378 petition</text>
  <text x="326" y="287" font-size="10" fill="currentColor">• maintenance fee — 37 CFR 1.20(e)–(g)</text>
  <text x="326" y="307" font-size="10" fill="currentColor">• petition fee — 37 CFR 1.17(m)</text>
  <text x="326" y="327" font-size="10" fill="currentColor">• statement: delay was unintentional</text>
  <path d="M450 336L450 372" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.7" marker-end="url(#rev-arrow)"/>
  <rect x="320" y="372" width="260" height="68" rx="12" fill="var(--paper-2,#f3eedf)" stroke="var(--plum,#6a3a72)" stroke-opacity="0.8" stroke-width="1.7"/>
  <text x="450" y="399" text-anchor="middle" font-size="12.5" font-weight="600" fill="currentColor">Unintentional to the</text>
  <text x="450" y="417" text-anchor="middle" font-size="12.5" font-weight="600" fill="currentColor">Director's satisfaction?</text>
  <path d="M580 406L650 406" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.6" marker-end="url(#rev-arrow)"/>
  <text x="615" y="398" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor">unclear</text>
  <rect x="650" y="376" width="220" height="60" rx="12" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="760" y="402" text-anchor="middle" font-size="11.5" font-weight="600" fill="currentColor">USPTO requests</text>
  <text x="760" y="420" text-anchor="middle" font-size="11.5" font-weight="600" fill="currentColor">further information</text>
  <path d="M760 376C760 312 690 288 592 288" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.4" stroke-dasharray="4 3" marker-end="url(#rev-arrow)"/>
  <text x="712" y="322" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.7">resubmit</text>
  <path d="M450 440L450 498" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.7" marker-end="url(#rev-arrow)"/>
  <text x="463" y="474" font-size="9.5" font-weight="700" fill="currentColor">Yes</text>
  <path d="M392 440L172 498" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.7" marker-end="url(#rev-arrow)"/>
  <text x="300" y="466" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">No</text>
  <rect x="320" y="498" width="260" height="84" rx="12" fill="var(--ink,#1f3a68)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <circle cx="348" cy="528" r="13" fill="none" stroke="var(--paper,#fbfaf6)" stroke-width="1.6"/>
  <text x="348" y="533" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">3</text>
  <text x="372" y="524" font-size="12.5" font-weight="700" fill="var(--paper,#fbfaf6)">Petition GRANTED</text>
  <text x="372" y="544" font-size="10.5" fill="var(--paper,#fbfaf6)">Patent reinstated —</text>
  <text x="372" y="562" font-size="10.5" fill="var(--paper,#fbfaf6)">intervening rights, 41(c)(2)</text>
  <rect x="45" y="498" width="250" height="84" rx="12" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.6"/>
  <text x="61" y="524" font-size="12.5" font-weight="700" fill="currentColor">Petition DISMISSED</text>
  <text x="61" y="544" font-size="10.5" fill="currentColor">file a petition for</text>
  <text x="61" y="562" font-size="10.5" fill="currentColor">reconsideration — 37 CFR 1.378(c)</text>
</svg>

## Step 1 — Confirm the patent has actually lapsed

Revival applies only to a patent that has already expired for non-payment; a fee that is merely late but still within its window is a payment problem, not a petition problem. Before invoking § 1.378, confirm the state precisely:

- If the fee is still within the six-month payment window or the six-month grace period, there is no lapse. Pay the fee, adding the [37 CFR § 1.20(h)](https://www.ecfr.gov/current/title-37/section-1.20) surcharge if the due date has passed. No petition is needed.
- If the effective grace deadline has passed with the fee unpaid, the patent has expired and ordinary payment will be refused. Only a petition to accept delayed payment under § 1.378 can reinstate it.

The distinction is the entire reason a docketing system must give the "lapsed" state its own status code rather than treating it as an especially overdue fee. A lapsed patent routes to counsel and a petition workflow; an in-grace fee routes to a paralegal for immediate payment with surcharge. Conflating the two either wastes a petition on a patent that could simply be paid, or worse, treats an expired patent as still merely late.

**Operational Action:** Gate the § 1.378 workflow on a confirmed post-grace lapse, and have the docketing record show the effective grace deadline it passed so the responsible team can see at a glance that the patent is expired rather than overdue.

## Step 2 — Meet the unintentional-delay standard

Since the elimination of the "unavoidable delay" standard for maintenance fees on 18 December 2013, there is a single standard: the delay in payment must have been **unintentional**. Under 35 U.S.C. § 41(c)(1), the Director may accept a delayed maintenance fee if the delay is shown to the Director's satisfaction to have been unintentional, and § 1.378 implements that standard.

Two features of the standard trip up petitioners. First, the *entire* period of delay must have been unintentional — from the moment the fee became due, through the grace period, and up to the moment the petition and payment are filed. A delay that was unintentional at first but became a deliberate decision to hold off once the lapse was discovered is no longer unintentional in full, and the petition can fail on that basis. Second, the standard is about the *payment* being unintentionally delayed, not merely the discovery of the lapse; a party that knew the fee was due and chose not to pay cannot later characterize that choice as unintentional.

The USPTO ordinarily accepts a straightforward statement of unintentional delay at face value, but it may require additional information if there is a question — for example, where the patent lapsed years earlier and the petition is filed only after the patented product became commercially significant. The petition must be signed in compliance with 37 CFR § 1.33(b).

**Operational Action:** Capture the full delay chronology in the docket — due date, discovery date, and petition date — so that if the USPTO questions the unintentional character of the delay, the record supports a truthful, consistent statement rather than a reconstruction after the fact.

## Step 3 — Assemble and file the petition

A § 1.378 petition to accept unintentionally delayed payment must include three things, and a missing element makes the petition incomplete:

1. **The required maintenance fee** at the current rate, set out in [37 CFR § 1.20(e) through (g)](https://www.ecfr.gov/current/title-37/section-1.20) for the 3.5-, 7.5-, and 11.5-year fees respectively, in the amount corresponding to the patent's current entity status.
2. **The petition fee** set out in [37 CFR § 1.17(m)](https://www.ecfr.gov/current/title-37/section-1.17). This is the fee that current rule attaches to the petition; the historical § 1.20(i) surcharge slot for delayed maintenance-fee payment is now reserved, so a system should cite § 1.17(m) rather than the retired provision.
3. **A statement that the delay was unintentional.** The statement is a representation to the office and must be accurate; if the person signing cannot truthfully make it, the petition cannot be filed.

Petitions and payments are submitted electronically through Patent Center. The petition is decided by the office rather than granted automatically, so it should be filed as promptly as the facts allow — a long, unexplained gap between discovering the lapse and filing the petition is itself a fact the USPTO may weigh against the unintentional characterization.

**Operational Action:** Build the petition package from a checklist that verifies all three elements are present and that the maintenance-fee amount matches the patent's current entity status, and re-verify status under [37 CFR § 1.27](https://www.ecfr.gov/current/title-37/section-1.27) or [§ 1.29](https://www.ecfr.gov/current/title-37/section-1.29) before filing, because status may have changed during the lapse.

## Step 4 — The intervening-rights caveat

A reinstated patent is not restored as if it never lapsed. Under 35 U.S.C. § 41(c)(2), a patent revived by acceptance of a delayed maintenance fee is subject to **intervening rights**: a third party who, after the six-month grace period closed but before the fee was accepted, made, purchased, offered to sell, used, or imported something protected by the patent — or made substantial preparation to do so — retains the right to continue that activity. The court may also permit continued practice to the extent and under terms it deems equitable.

This is a substantive consequence, not a formality. A patent that lapsed and was quietly relied upon by competitors during the gap comes back encumbered, and the value of reinstatement depends heavily on how long the lapse lasted and what happened during it. A docketing and portfolio system should therefore record the lapse and reinstatement window explicitly, because that window defines the period in which intervening rights could have arisen.

**Operational Action:** Record the exact lapse-to-reinstatement window on the patent record, and surface it to counsel evaluating enforcement, because any third-party activity in that window may carry intervening rights that limit what the revived patent can be asserted against.

## Step 5 — Outcomes and reconsideration

The petition resolves in one of three ways, shown in the decision tree above:

- **Granted.** The Director accepts the delayed payment, the patent is reinstated, and it is treated as though it had not expired — subject to the intervening rights described above. The docketing system must then reset the maintenance-fee schedule so the *next* fee is tracked normally.
- **Further information requested.** If the unintentional character of the delay is in question, the USPTO requests more information before deciding. The petitioner supplements the record and the petition is reconsidered.
- **Dismissed.** If the office is not satisfied the delay was unintentional, the petition is dismissed. The petitioner may request reconsideration under 37 CFR § 1.378(c), addressing the deficiency the office identified.

Whatever the outcome, the docketing record must capture it. A granted petition reopens an active maintenance-fee obligation that has to be re-docketed under the [Maintenance Fee Docketing](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/maintenance-fee-docketing/) schedule; a dismissal leaves the patent expired unless reconsideration succeeds, and the matter should not silently revert to an "active" state on the strength of a filed-but-undecided petition.

**Operational Action:** Treat a filed petition as a pending state distinct from both "lapsed" and "active," and only mark the patent active — and re-arm the next maintenance-fee window — once the grant is confirmed, so a dismissed petition never leaves a dead patent showing as live.

## Frequently Asked Questions

<details>
<summary>What standard applies to reviving a patent that lapsed for an unpaid maintenance fee?</summary>
<div class="details-body">
The unintentional-delay standard. Under 35 U.S.C. § 41(c) and 37 CFR § 1.378, the Director may accept a delayed maintenance fee if the delay in payment is shown to have been unintentional. The older "unavoidable delay" standard for maintenance fees was eliminated in December 2013, so unintentional is now the only route.
</div>
</details>

<details>
<summary>What must the petition to accept a delayed maintenance fee include?</summary>
<div class="details-body">
Three elements: the required maintenance fee under 37 CFR § 1.20(e) through (g) at the current rate and entity status, the petition fee under 37 CFR § 1.17(m), and a statement that the delay in payment was unintentional. The petition must be properly signed, and the USPTO may request additional information if the unintentional character of the delay is in question.
</div>
</details>

<details>
<summary>Does the entire period of delay have to be unintentional?</summary>
<div class="details-body">
Yes. The delay must have been unintentional from when the fee became due, through the grace period, and up to when the petition and payment are filed. A delay that started unintentionally but became a deliberate choice to hold off after the lapse was discovered no longer qualifies, which is why a long unexplained gap before filing can defeat the petition.
</div>
</details>

<details>
<summary>Is a revived patent as strong as one that never lapsed?</summary>
<div class="details-body">
Not necessarily. Under 35 U.S.C. § 41(c)(2) a reinstated patent is subject to intervening rights: a third party who made, used, sold, or substantially prepared to do those things during the lapse — after the grace period but before the fee was accepted — may continue. The value of reinstatement therefore depends on how long the patent was lapsed and what happened during that window.
</div>
</details>

## Related

- [Maintenance Fee Docketing](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/maintenance-fee-docketing/) — the schedule that must be re-armed once a petition is granted.
- [USPTO Maintenance Fee Grace-Period Calculation](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/maintenance-fee-docketing/uspto-maintenance-fee-grace-period-calculation/) — how the grace deadline whose passing triggers a lapse is computed.
- [USPTO Maintenance Fees vs EPO Annuities](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/maintenance-fee-docketing/uspto-maintenance-fees-vs-epo-annuities/) — how European re-establishment differs from the US petition path.
- [Core Docketing Architecture & Deadline Types](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/) — the status-code and audit conventions the revival workflow plugs into.

↑ Back to [Maintenance Fee Docketing](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/maintenance-fee-docketing/)

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "Revive a lapsed US patent by unintentional-delay petition",
  "description": "The decision path for reinstating a US patent that expired for non-payment of a maintenance fee, under 35 U.S.C. 41(c) and 37 CFR 1.378.",
  "step": [
    {
      "@type": "HowToStep",
      "name": "Confirm the lapse",
      "text": "Verify the effective grace deadline has passed unpaid so the patent has expired; a fee still within its window or grace period is paid directly, with the 37 CFR 1.20(h) surcharge if past due, rather than by petition."
    },
    {
      "@type": "HowToStep",
      "name": "Meet the unintentional standard",
      "text": "Confirm the entire delay in payment — from the due date through filing — was unintentional under 35 U.S.C. 41(c) and 37 CFR 1.378, and capture the full chronology in case the USPTO requests more information."
    },
    {
      "@type": "HowToStep",
      "name": "Assemble the petition",
      "text": "File a 1.378 petition with the required maintenance fee under 37 CFR 1.20(e) to (g) at current entity status, the petition fee under 37 CFR 1.17(m), and a signed statement that the delay was unintentional."
    },
    {
      "@type": "HowToStep",
      "name": "Account for intervening rights",
      "text": "Record the lapse-to-reinstatement window, because a reinstated patent is subject to intervening rights under 35 U.S.C. 41(c)(2) for third-party activity during the lapse."
    },
    {
      "@type": "HowToStep",
      "name": "Handle the outcome",
      "text": "On grant, re-arm the maintenance-fee schedule; on a request for information, supplement the record; on dismissal, file a petition for reconsideration under 37 CFR 1.378(c) and keep the patent marked expired until reinstatement is confirmed."
    }
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What standard applies to reviving a patent that lapsed for an unpaid maintenance fee?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "The unintentional-delay standard. Under 35 U.S.C. 41(c) and 37 CFR 1.378, the Director may accept a delayed maintenance fee if the delay in payment is shown to have been unintentional. The older unavoidable-delay standard for maintenance fees was eliminated in December 2013."
      }
    },
    {
      "@type": "Question",
      "name": "What must the petition to accept a delayed maintenance fee include?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "The required maintenance fee under 37 CFR 1.20(e) through (g) at the current rate and entity status, the petition fee under 37 CFR 1.17(m), and a statement that the delay in payment was unintentional. The petition must be signed, and the USPTO may request additional information if the delay's character is in question."
      }
    },
    {
      "@type": "Question",
      "name": "Does the entire period of delay have to be unintentional?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. The delay must be unintentional from when the fee became due, through the grace period, and up to filing the petition and payment. A delay that became a deliberate choice to hold off after the lapse was discovered no longer qualifies, so a long unexplained gap before filing can defeat the petition."
      }
    },
    {
      "@type": "Question",
      "name": "Is a revived patent as strong as one that never lapsed?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Not necessarily. Under 35 U.S.C. 41(c)(2) a reinstated patent is subject to intervening rights: a third party who made, used, sold, or substantially prepared to do so during the lapse may continue. The value of reinstatement depends on how long the patent was lapsed and what happened during that window."
      }
    }
  ]
}
</script>
</content>
