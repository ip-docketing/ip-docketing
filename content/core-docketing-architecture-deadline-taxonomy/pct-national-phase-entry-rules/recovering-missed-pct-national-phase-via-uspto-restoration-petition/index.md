---
title: "Recovering a Missed PCT National Phase Entry via USPTO Restoration Petition"
description: A decision guide to the USPTO recovery paths for a missed 30-month PCT national-phase deadline — revival for unintentional delay under 37 CFR § 1.137, PCT reinstatement under Rule 49.6, and how these differ from priority restoration under 37 CFR § 1.452.
slug: recovering-missed-pct-national-phase-via-uspto-restoration-petition
type: reference
breadcrumb: "Recovering a Missed PCT National Phase Entry via USPTO Restoration Petition"
datePublished: 2026-07-16
dateModified: 2026-07-16
---

# Recovering a Missed PCT National Phase Entry via USPTO Restoration Petition

When the 30-month US national-phase deadline lapses, the application does not vanish — but the recovery route depends entirely on *what* was missed, and choosing the wrong petition wastes fees and time. This guide walks the decision: revival of an abandoned national stage for unintentional delay under 37 CFR § 1.137, reinstatement of rights under PCT Rule 49.6, and the distinct remedy of restoring the right of priority under 37 CFR § 1.452, together with the required statement, the fees, and the timing each demands.

The single most common error is treating all three as interchangeable "late-entry fixes." They are not. Revival and reinstatement address a national stage that went abandoned because the 30-month acts were not performed; priority restoration addresses an entirely different failure — an international application filed just after the 12-month priority year. This page sits under the [PCT National Phase Entry Rules](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/) framework and picks up exactly where a `REVIEW_REQUIRED` restoration flag from the entry engine leaves off.

## Two Different Failures, Two Different Remedies

Before selecting a petition, classify the failure. The table separates the recovery paths by what actually lapsed.

| Recovery path | What failed | Governing rule | Standard | Restores |
|---|---|---|---|---|
| **Revival (unintentional)** | 30-month national-stage acts not performed; application abandoned | 37 CFR § 1.137(a) | Entire delay unintentional | The abandoned national stage |
| **PCT reinstatement of rights** | Acts under Art. 22/39 not timely performed | PCT Rule 49.6; 37 CFR § 1.495(c)–(d) | Unintentional (US standard) | The right to enter national phase |
| **Priority restoration** | International application filed after the 12-month priority year | 37 CFR § 1.452 | Unintentional (or unavoidable) | The priority claim, not the entry act |

The first two paths overlap heavily in US practice: the USPTO implements PCT Rule 49.6 reinstatement through the same unintentional-delay machinery as [37 CFR § 1.137](https://www.ecfr.gov/current/title-37/chapter-I/subchapter-A/part-1/subpart-B/section-1.137), so a national stage that became abandoned for failure to perform the [37 CFR § 1.495](https://www.ecfr.gov/current/title-37/chapter-I/subchapter-A/part-1/subpart-C/section-1.495) acts is revived on a petition, a fee, and a statement that the entire period of delay was unintentional. The third path — [37 CFR § 1.452](https://www.ecfr.gov/current/title-37/chapter-I/subchapter-A/part-1/subpart-C/section-1.452) — is a fundamentally different remedy that a docketing system must not conflate with late entry.

**Operational Action:** Before opening any petition, record which deadline lapsed — the 30-month entry acts or the 12-month priority year — because that single fact selects the remedy and every downstream fee and statement.

## Path A: Reviving the Abandoned National Stage

If the 30-month acts were not performed, the national stage is abandoned under 37 CFR § 1.495(h). The cure is a petition under 37 CFR § 1.137(a) accompanied by four things: the required reply (the national-stage entry acts that were missing — basic national fee, translation, oath), the petition fee under 37 CFR § 1.17(m), a statement that the entire period of delay from the due date to the filing of the petition was unintentional, and, where the delay is lengthy, additional information the Office may require to support the unintentional statement.

Because the standard is that the *entire* delay was unintentional, a gap between discovering the miss and filing the petition can itself defeat the showing. The petition must be filed promptly once the lapse is known, and any period of deliberate inaction after discovery undermines the statement.

<svg viewBox="0 0 880 648" role="img" aria-labelledby="rec-title rec-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="rec-title">Decision tree for recovering a missed US national-phase deadline</title>
  <desc id="rec-desc">A decision tree begins with a missed US national-phase deadline and a decision node asking which deadline lapsed. The left branch, entry acts missed, leads to an abandoned application under 37 CFR 1.495(h), then to the revival remedy for unintentional delay under 37 CFR 1.137(a) and PCT reinstatement under Rule 49.6, then to the requirements of a petition plus fee under 37 CFR 1.17(m), a statement that the entire delay was unintentional, and the national-stage entry acts, ending in the outcome that the national stage is revived. The right branch, the 12-month priority year missed because the international application was filed within two months after it, leads to the distinct remedy of restoration of the right of priority under 37 CFR 1.452, then to its requirements of a petition, fee, and unintentional statement filed at the receiving office or designated office, ending in the outcome that the priority claim is restored and the entry window is recomputed.</desc>
  <defs>
    <marker id="rec-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <!-- root -->
  <rect x="320" y="28" width="240" height="56" rx="12" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8"/>
  <text x="440" y="52" text-anchor="middle" font-size="10" font-weight="700" letter-spacing="0.05em" fill="currentColor" fill-opacity="0.6">MISSED DEADLINE</text>
  <text x="440" y="72" text-anchor="middle" font-size="13" font-weight="600" fill="currentColor">US national phase</text>
  <path d="M440 84L440 116" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8" marker-end="url(#rec-arrow)"/>
  <!-- decision -->
  <rect x="320" y="118" width="240" height="60" rx="12" fill="var(--paper-2,#f3eedf)" stroke="var(--gold,#c9962b)" stroke-opacity="0.85" stroke-width="1.8"/>
  <text x="440" y="142" text-anchor="middle" font-size="10" font-weight="700" letter-spacing="0.05em" fill="currentColor" fill-opacity="0.6">DECISION</text>
  <text x="440" y="162" text-anchor="middle" font-size="12.5" font-weight="600" fill="currentColor">Which deadline lapsed?</text>
  <!-- branch elbows -->
  <path d="M410 178L410 200L210 200L210 222" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.7" marker-end="url(#rec-arrow)"/>
  <path d="M470 178L470 200L670 200L670 222" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.7" marker-end="url(#rec-arrow)"/>
  <text x="210" y="194" text-anchor="middle" font-size="9.5" font-weight="600" fill="currentColor" fill-opacity="0.8">entry acts missed</text>
  <text x="670" y="194" text-anchor="middle" font-size="9.5" font-weight="600" fill="currentColor" fill-opacity="0.8">priority year missed</text>
  <!-- LEFT COLUMN -->
  <rect x="60" y="222" width="300" height="54" rx="11" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="210" y="245" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">30-month entry acts</text>
  <text x="210" y="263" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">not performed in time</text>
  <path d="M210 276L210 300" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.7" marker-end="url(#rec-arrow)"/>
  <rect x="60" y="300" width="300" height="54" rx="11" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="210" y="323" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">Application abandoned</text>
  <text x="210" y="341" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.75">37 CFR 1.495(h)</text>
  <path d="M210 354L210 378" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.7" marker-end="url(#rec-arrow)"/>
  <rect x="60" y="378" width="300" height="80" rx="11" fill="var(--paper-2,#f3eedf)" stroke="var(--ink,#1f3a68)" stroke-opacity="0.7" stroke-width="1.6"/>
  <text x="210" y="399" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--ink,#1f3a68)">REMEDY &#183; REVIVAL</text>
  <text x="210" y="417" text-anchor="middle" font-size="10" fill="currentColor">Unintentional delay 37 CFR 1.137(a)</text>
  <text x="210" y="433" text-anchor="middle" font-size="10" fill="currentColor">PCT reinstatement Rule 49.6</text>
  <text x="210" y="449" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.7">37 CFR 1.495(c)&#8211;(d)</text>
  <path d="M210 458L210 482" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.7" marker-end="url(#rec-arrow)"/>
  <rect x="60" y="482" width="300" height="80" rx="11" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="210" y="503" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor" fill-opacity="0.65">REQUIRED</text>
  <text x="210" y="521" text-anchor="middle" font-size="10" fill="currentColor">Petition + fee (37 CFR 1.17(m))</text>
  <text x="210" y="537" text-anchor="middle" font-size="10" fill="currentColor">Statement: entire delay unintentional</text>
  <text x="210" y="553" text-anchor="middle" font-size="10" fill="currentColor">+ the national-stage entry acts</text>
  <path d="M210 562L210 586" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.7" marker-end="url(#rec-arrow)"/>
  <rect x="60" y="586" width="300" height="48" rx="11" fill="var(--ink,#1f3a68)" stroke="var(--ink,#1f3a68)" stroke-width="1.5"/>
  <text x="210" y="608" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">National stage revived</text>
  <text x="210" y="624" text-anchor="middle" font-size="9" fill="var(--paper,#fbfaf6)" fill-opacity="0.85">entered late but preserved</text>
  <!-- RIGHT COLUMN -->
  <rect x="520" y="222" width="300" height="62" rx="11" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="670" y="243" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">Int'l app filed within</text>
  <text x="670" y="260" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">2 months after the</text>
  <text x="670" y="277" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">12-month priority year</text>
  <path d="M670 284L670 308" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.7" marker-end="url(#rec-arrow)"/>
  <rect x="520" y="308" width="300" height="70" rx="11" fill="var(--paper-2,#f3eedf)" stroke="var(--teal,#2e6f7a)" stroke-opacity="0.7" stroke-width="1.6"/>
  <text x="670" y="330" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--teal,#2e6f7a)">REMEDY &#183; PRIORITY</text>
  <text x="670" y="349" text-anchor="middle" font-size="10" fill="currentColor">Restoration of the right</text>
  <text x="670" y="366" text-anchor="middle" font-size="10" fill="currentColor">of priority (37 CFR 1.452)</text>
  <path d="M670 378L670 402" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.7" marker-end="url(#rec-arrow)"/>
  <rect x="520" y="402" width="300" height="70" rx="11" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="670" y="424" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor" fill-opacity="0.65">REQUIRED</text>
  <text x="670" y="443" text-anchor="middle" font-size="10" fill="currentColor">Petition + fee + statement</text>
  <text x="670" y="460" text-anchor="middle" font-size="10" fill="currentColor">unintentional (RO/US or DO/US)</text>
  <path d="M670 472L670 496" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.7" marker-end="url(#rec-arrow)"/>
  <rect x="520" y="496" width="300" height="52" rx="11" fill="var(--teal,#2e6f7a)" stroke="var(--teal,#2e6f7a)" stroke-width="1.5"/>
  <text x="670" y="519" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">Priority claim restored</text>
  <text x="670" y="536" text-anchor="middle" font-size="9" fill="var(--paper,#fbfaf6)" fill-opacity="0.85">entry window recomputed</text>
</svg>

**Operational Action:** File the revival petition the moment the lapse is confirmed and timestamp the discovery date in the audit log — the "entire delay unintentional" statement covers the gap up to filing, so an internal delay after discovery is itself a defect.

## Path B: Restoring the Right of Priority (Do Not Confuse)

Restoration of the right of priority under 37 CFR § 1.452 is not a late-entry cure. It applies when the international application itself was filed after the 12-month Paris Convention priority period but within two months of its expiration. On a petition, the prescribed fee, and a statement that the failure to file within twelve months was unintentional (the USPTO applies the unintentional standard; some receiving offices apply the stricter "unavoidable" or due-care standard), the priority claim is restored — which in turn re-anchors the 30-month national-phase clock to the earlier priority date.

The docketing distinction is sharp: a Path A revival restores an abandoned *entry*; a Path B restoration restores a *priority claim* and therefore changes the base date every downstream deadline is computed from. Feeding a restored priority date back through the entry engine recomputes the national-phase window and every child deadline, which is why priority-chain integrity — the subject of the broader [detecting broken priority chains in PCT filings](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/priority-claim-chain-validation/detecting-broken-priority-chains-in-pct-filings/) work — must be re-validated after any restoration.

## Encoding the Decision in Code

A docketing system should classify the failure and route to the correct remedy deterministically rather than leaving it to ad-hoc judgment. The classifier below keys off which deadline lapsed and returns the applicable rule, fee code, and required statement:

```python
from datetime import date
from dataclasses import dataclass
from dateutil.relativedelta import relativedelta

@dataclass(frozen=True)
class RecoveryRoute:
    remedy: str
    rule: str
    fee_code: str
    statement: str

def select_recovery_route(
    priority: date, intl_filing: date, entry_deadline: date, today: date
) -> RecoveryRoute:
    """Pick the USPTO recovery path from what actually lapsed."""
    # Priority year first: was the international application itself filed late?
    priority_year_end = priority + relativedelta(months=12)
    restoration_window_end = priority_year_end + relativedelta(months=2)
    if priority_year_end < intl_filing <= restoration_window_end:
        return RecoveryRoute(
            remedy="Restoration of the right of priority",
            rule="37 CFR 1.452",
            fee_code="37 CFR 1.17(m)",
            statement="failure to file within 12 months was unintentional",
        )
    # Otherwise, a lapsed 30-month entry is a revival case.
    if today > entry_deadline:
        return RecoveryRoute(
            remedy="Revival / PCT reinstatement of rights",
            rule="37 CFR 1.137(a); PCT Rule 49.6",
            fee_code="37 CFR 1.17(m)",
            statement="entire period of delay was unintentional",
        )
    raise ValueError("No lapse detected — nothing to recover")

# International app filed 40 days after the priority year -> priority restoration.
route = select_recovery_route(date(2022, 3, 1), date(2023, 4, 10),
                              date(2024, 9, 1), date(2024, 10, 1))
assert route.rule == "37 CFR 1.452"
```

**Operational Action:** Never auto-file a petition — the classifier only flags the route; the petition, statement, and any explanation of a lengthy delay are attorney work that must clear human sign-off before submission.

## Timing and Fees at a Glance

Each path carries its own fee and its own timing discipline. Both petition fees are set by 37 CFR § 1.17(m), and both statements turn on the unintentional standard, but the triggering events differ.

| Path | Deadline to act | Fee basis | Key statement |
|---|---|---|---|
| Revival / reinstatement | Promptly after discovering the lapse | 37 CFR § 1.17(m) | Entire delay unintentional |
| Priority restoration | Within the restoration window (int'l app ≤ 2 months late) | 37 CFR § 1.17(m) | 12-month failure unintentional |

For a petition filed well after the lapse, the Office may require additional explanation supporting the unintentional statement, so the audit trail should preserve the discovery date, the internal handling timeline, and the reason for any delay. The same unintentional-delay machinery governs reviving a lapsed granted patent for missed maintenance fees, covered in [reviving a lapsed patent with a USPTO unintentional-delay petition](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/maintenance-fee-docketing/reviving-a-lapsed-patent-uspto-unintentional-delay-petition/), so a firm can share one petition workflow across both.

## Frequently Asked Questions

<details>
<summary>What standard applies to reviving a missed 30-month US national phase entry?</summary>
<div class="details-body">
The unintentional-delay standard. Under 37 CFR 1.137(a) the applicant must state that the entire period of delay, from the due date until the petition is filed, was unintentional, and pay the petition fee under 37 CFR 1.17(m). The USPTO implements PCT Rule 49.6 reinstatement through this same machinery, so a national stage abandoned for failure to perform the 37 CFR 1.495 acts is revived on that showing plus the missing entry acts.
</div>
</details>

<details>
<summary>How is priority restoration different from reviving a missed national phase entry?</summary>
<div class="details-body">
They fix different failures. Restoration of the right of priority under 37 CFR 1.452 applies when the international application was filed after the 12-month priority year but within two months of it, and it restores the priority claim, which re-anchors the entry clock to the earlier date. Revival under 37 CFR 1.137 restores a national stage that went abandoned because the 30-month entry acts were not performed. Confusing the two files the wrong petition.
</div>
</details>

<details>
<summary>Does a long delay before filing the revival petition matter?</summary>
<div class="details-body">
Yes. Because the statement must cover the entire delay up to the filing of the petition, deliberate inaction after discovering the lapse can defeat the unintentional showing. For petitions filed well after the abandonment, the Office may require additional information explaining the delay, so the petition should be filed promptly and the discovery date and handling timeline should be preserved in the audit log.
</div>
</details>

<details>
<summary>Can a docketing system file the restoration petition automatically?</summary>
<div class="details-body">
No. A system can classify which recovery route applies and assemble the fee code and statement template, but the petition, the unintentional statement, and any explanation of delay are attorney work requiring human sign-off. Auto-filing a petition or auto-docketing a restored deadline without counsel review is a malpractice vector, so the engine only flags the route.
</div>
</details>

## Related

- [PCT National Phase Entry Rules](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/) — the entry engine whose restoration flag hands off to these recovery paths.
- [USPTO vs EPO National Phase Entry Differences](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/uspto-vs-epo-national-phase-entry-differences/) — how the missed-deadline consequences diverge by office.
- [Reviving a Lapsed Patent: USPTO Unintentional Delay Petition](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/maintenance-fee-docketing/reviving-a-lapsed-patent-uspto-unintentional-delay-petition/) — the same 37 CFR 1.137 machinery applied to missed maintenance fees.
- [Detecting Broken Priority Chains in PCT Filings](https://www.ip-docketing.com/automated-deadline-calculation-rule-engines/priority-claim-chain-validation/detecting-broken-priority-chains-in-pct-filings/) — re-validating the chain after a priority restoration.

↑ Back to [PCT National Phase Entry Rules](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/)

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "Recover a missed PCT national phase entry at the USPTO",
  "description": "Classify what lapsed and select the correct USPTO remedy: revival for unintentional delay under 37 CFR 1.137, PCT reinstatement under Rule 49.6, or restoration of the right of priority under 37 CFR 1.452.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Classify the failure", "text": "Determine whether the 30-month national-stage entry acts lapsed or the 12-month priority year was missed, because that single fact selects the remedy."},
    {"@type": "HowToStep", "position": 2, "name": "For a lapsed entry, revive under 37 CFR 1.137", "text": "File a petition with the fee under 37 CFR 1.17(m), a statement that the entire delay was unintentional, and the missing national-stage entry acts, using the same machinery as PCT Rule 49.6 reinstatement."},
    {"@type": "HowToStep", "position": 3, "name": "For a late priority filing, restore priority under 37 CFR 1.452", "text": "Where the international application was filed within two months after the 12-month priority year, petition to restore the right of priority on a statement that the failure was unintentional, which re-anchors the entry clock."},
    {"@type": "HowToStep", "position": 4, "name": "File promptly and preserve the timeline", "text": "Submit the petition as soon as the lapse is confirmed and record the discovery date and handling timeline, since the unintentional statement must cover the entire delay."},
    {"@type": "HowToStep", "position": 5, "name": "Keep petitions under attorney control", "text": "Let the system flag the route and assemble fee codes and templates, but require human sign-off before any petition is filed or any restored deadline is docketed."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "What standard applies to reviving a missed 30-month US national phase entry?", "acceptedAnswer": {"@type": "Answer", "text": "The unintentional-delay standard. Under 37 CFR 1.137(a) the applicant must state that the entire delay until the petition is filed was unintentional and pay the fee under 37 CFR 1.17(m). The USPTO implements PCT Rule 49.6 reinstatement through this same machinery, plus the missing entry acts."}},
    {"@type": "Question", "name": "How is priority restoration different from reviving a missed national phase entry?", "acceptedAnswer": {"@type": "Answer", "text": "They fix different failures. Restoration under 37 CFR 1.452 applies when the international application was filed within two months after the 12-month priority year and restores the priority claim. Revival under 37 CFR 1.137 restores a national stage abandoned for failure to perform the 30-month entry acts."}},
    {"@type": "Question", "name": "Does a long delay before filing the revival petition matter?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. The statement must cover the entire delay up to filing, so deliberate inaction after discovering the lapse can defeat the unintentional showing. The Office may require additional information explaining a lengthy delay, so file promptly and preserve the discovery date and handling timeline."}},
    {"@type": "Question", "name": "Can a docketing system file the restoration petition automatically?", "acceptedAnswer": {"@type": "Answer", "text": "No. A system can classify the route and assemble fee codes and statement templates, but the petition, the unintentional statement, and any explanation of delay are attorney work requiring human sign-off. Auto-filing or auto-docketing a restored deadline is a malpractice vector."}}
  ]
}
</script>
