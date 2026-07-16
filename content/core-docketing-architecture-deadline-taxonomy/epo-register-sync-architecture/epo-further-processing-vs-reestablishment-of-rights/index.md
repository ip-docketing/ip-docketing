---
title: "EPO Further Processing vs Re-establishment of Rights"
description: A comparison of the two EPO remedies for a missed time limit — further processing (Article 121 EPC, Rule 135, the no-fault default) versus re-establishment of rights (Article 122 EPC, Rule 136, the all-due-care remedy) — with the excluded periods, deadlines, and fees.
slug: epo-further-processing-vs-reestablishment-of-rights
type: reference
breadcrumb: "EPO Further Processing vs Re-establishment of Rights"
datePublished: 2026-07-16
dateModified: 2026-07-16
---

# EPO Further Processing vs Re-establishment of Rights

When an EPO time limit is missed, the European Patent Convention offers two very different escape hatches: further processing, a no-fault remedy available for most time limits on a simple request plus fee, and re-establishment of rights, a discretionary remedy reserved for the periods further processing cannot reach and granted only on a showing of all due care. This page contrasts the two — the standard each applies, the periods excluded from further processing, the deadline to request each, and the fees — so a docketing system routes a missed EPO deadline to the correct remedy instead of the more expensive or unavailable one.

The distinction is decisive in practice. Choosing further processing where it is excluded (most importantly for the priority year) wastes a filing; choosing re-establishment where further processing would have worked exposes the applicant to a due-care burden that was never necessary. This sits under the [EPO Register Sync Architecture](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/epo-register-sync-architecture/) pipeline, which surfaces the missed-limit event that these remedies respond to.

## The Default and the Exception

Further processing under [Article 121 EPC](https://www.epo.org/en/legal/epc/2020/a121.html) and [Rule 135 EPC](https://www.epo.org/en/legal/epc/2020/r135.html) is the default. Re-establishment under [Article 122 EPC](https://www.epo.org/en/legal/epc/2020/a122.html) and [Rule 136 EPC](https://www.epo.org/en/legal/epc/2020/r136.html) is the fallback for what further processing excludes. The table sets them side by side.

| Dimension | Further processing (Art. 121, Rule 135) | Re-establishment (Art. 122, Rule 136) |
|---|---|---|
| **Standard** | No fault; automatic on request + fee | All due care required by the circumstances |
| **Availability** | Most EPO time limits (the default remedy) | Only periods excluded from further processing |
| **Deadline to request** | 2 months from the Rule 112(1) noting of loss of rights | 2 months from removal of the cause, and at most 1 year from the missed limit |
| **How the request is made** | Complete the omitted act + pay the fee | File a reasoned request + complete the act + pay the fee |
| **Fee** | Further-processing fee (per omitted act) | Re-establishment fee |
| **Headline excluded period** | — | Priority year (Art. 87(1)); further-processing and re-establishment periods |

**Operational Action:** Route a missed EPO limit to further processing by default and reserve re-establishment for periods on the Rule 135(2) exclusion list — flipping that default turns a routine fee payment into a due-care petition.

## Further Processing: the No-Fault Default

Further processing is deliberately low-friction. For the great majority of EPO procedural time limits, the applicant does not have to explain *why* the deadline was missed at all. The remedy is granted on two acts: completing the omitted act (for example, paying the outstanding fee or filing the missing response) and paying the further-processing fee. The request must be made within two months of the communication noting the loss of rights under [Rule 112(1) EPC](https://www.epo.org/en/legal/epc/2020/r112.html) — that communication, not the original deadline, starts the clock.

Because it is no-fault, further processing is the remedy a docketing system should assume first whenever the register surfaces a missed procedural limit. The [EPO Register Sync Architecture](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/epo-register-sync-architecture/) pipeline anchors the further-processing window to the Rule 112(1) noting date it ingests, then rolls it off EPO closure days under Rule 134(1) EPC like any other deadline.

<svg viewBox="0 0 880 515" role="img" aria-labelledby="epofp-title epofp-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="epofp-title">Decision tree choosing between EPO further processing and re-establishment of rights</title>
  <desc id="epofp-desc">A decision tree starts with a missed EPO time limit and a decision node asking whether the period is excluded from further processing under Rule 135(2). The left branch, no and covering most limits, leads to further processing under Article 121 EPC and Rule 135, a no-fault remedy on request plus fee, whose requirements are a request within two months of the Rule 112(1) noting of loss of rights plus the further-processing fee plus completion of the omitted act, ending in the outcome that proceedings continue with no fault shown. The right branch, yes and covering excluded periods such as the priority year, leads to re-establishment of rights under Article 122 EPC and Rule 136, requiring all due care, whose requirements are a reasoned request within two months of removal of the cause of non-compliance and at most one year from the missed limit plus the re-establishment fee plus completion of the act, ending in the outcome that the right is re-established once due care is accepted.</desc>
  <defs>
    <marker id="epofp-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="currentColor"/>
    </marker>
  </defs>
  <!-- root -->
  <rect x="320" y="28" width="240" height="54" rx="12" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8"/>
  <text x="440" y="51" text-anchor="middle" font-size="10" font-weight="700" letter-spacing="0.05em" fill="currentColor" fill-opacity="0.6">MISSED TIME LIMIT</text>
  <text x="440" y="70" text-anchor="middle" font-size="13" font-weight="600" fill="currentColor">EPO procedure</text>
  <path d="M440 82L440 114" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8" marker-end="url(#epofp-arrow)"/>
  <!-- decision -->
  <rect x="300" y="114" width="280" height="64" rx="12" fill="var(--paper-2,#f3eedf)" stroke="var(--gold,#c9962b)" stroke-opacity="0.85" stroke-width="1.8"/>
  <text x="440" y="136" text-anchor="middle" font-size="10" font-weight="700" letter-spacing="0.05em" fill="currentColor" fill-opacity="0.6">DECISION</text>
  <text x="440" y="154" text-anchor="middle" font-size="12" font-weight="600" fill="currentColor">Excluded from further</text>
  <text x="440" y="171" text-anchor="middle" font-size="12" font-weight="600" fill="currentColor">processing? (Rule 135(2))</text>
  <!-- branch elbows -->
  <path d="M400 178L400 200L210 200L210 224" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.7" marker-end="url(#epofp-arrow)"/>
  <path d="M480 178L480 200L670 200L670 224" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.7" marker-end="url(#epofp-arrow)"/>
  <text x="210" y="194" text-anchor="middle" font-size="9.5" font-weight="600" fill="currentColor" fill-opacity="0.8">No &#183; most limits</text>
  <text x="670" y="194" text-anchor="middle" font-size="9.5" font-weight="600" fill="currentColor" fill-opacity="0.8">Yes &#183; priority year, etc.</text>
  <!-- LEFT COLUMN : further processing -->
  <rect x="60" y="224" width="300" height="78" rx="11" fill="var(--paper-2,#f3eedf)" stroke="var(--ink,#1f3a68)" stroke-opacity="0.7" stroke-width="1.6"/>
  <text x="210" y="246" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--ink,#1f3a68)">FURTHER PROCESSING</text>
  <text x="210" y="264" text-anchor="middle" font-size="10" fill="currentColor">Art. 121 EPC &#183; Rule 135</text>
  <text x="210" y="281" text-anchor="middle" font-size="10" fill="currentColor">no-fault &#183; on request + fee</text>
  <text x="210" y="297" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.7">the default remedy</text>
  <path d="M210 302L210 326" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.7" marker-end="url(#epofp-arrow)"/>
  <rect x="60" y="326" width="300" height="84" rx="11" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="210" y="347" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor" fill-opacity="0.65">REQUIRED</text>
  <text x="210" y="365" text-anchor="middle" font-size="10" fill="currentColor">Request within 2 months of</text>
  <text x="210" y="381" text-anchor="middle" font-size="10" fill="currentColor">the Rule 112(1) noting of loss</text>
  <text x="210" y="397" text-anchor="middle" font-size="10" fill="currentColor">+ FP fee + complete the act</text>
  <path d="M210 410L210 434" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.7" marker-end="url(#epofp-arrow)"/>
  <rect x="60" y="434" width="300" height="52" rx="11" fill="var(--ink,#1f3a68)" stroke="var(--ink,#1f3a68)" stroke-width="1.5"/>
  <text x="210" y="457" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">Proceedings continue</text>
  <text x="210" y="474" text-anchor="middle" font-size="9" fill="var(--paper,#fbfaf6)" fill-opacity="0.85">no fault shown</text>
  <!-- RIGHT COLUMN : re-establishment -->
  <rect x="520" y="224" width="300" height="78" rx="11" fill="var(--paper-2,#f3eedf)" stroke="var(--teal,#2e6f7a)" stroke-opacity="0.7" stroke-width="1.6"/>
  <text x="670" y="246" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--teal,#2e6f7a)">RE-ESTABLISHMENT</text>
  <text x="670" y="264" text-anchor="middle" font-size="10" fill="currentColor">Art. 122 EPC &#183; Rule 136</text>
  <text x="670" y="281" text-anchor="middle" font-size="10" fill="currentColor">all due care required</text>
  <text x="670" y="297" text-anchor="middle" font-size="9.5" fill="currentColor" fill-opacity="0.7">by the circumstances</text>
  <path d="M670 302L670 326" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.7" marker-end="url(#epofp-arrow)"/>
  <rect x="520" y="326" width="300" height="96" rx="11" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="670" y="347" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor" fill-opacity="0.65">REQUIRED</text>
  <text x="670" y="365" text-anchor="middle" font-size="10" fill="currentColor">Within 2 months of removal</text>
  <text x="670" y="381" text-anchor="middle" font-size="10" fill="currentColor">of the cause of non-compliance</text>
  <text x="670" y="397" text-anchor="middle" font-size="10" fill="currentColor">and max 1 year from the limit</text>
  <text x="670" y="413" text-anchor="middle" font-size="10" fill="currentColor">+ RE fee + complete the act</text>
  <path d="M670 422L670 446" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.7" marker-end="url(#epofp-arrow)"/>
  <rect x="520" y="446" width="300" height="52" rx="11" fill="var(--teal,#2e6f7a)" stroke="var(--teal,#2e6f7a)" stroke-width="1.5"/>
  <text x="670" y="469" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper,#fbfaf6)">Right re-established</text>
  <text x="670" y="486" text-anchor="middle" font-size="9" fill="var(--paper,#fbfaf6)" fill-opacity="0.85">due care accepted</text>
</svg>

## Re-establishment: the All-Due-Care Remedy

Re-establishment of rights is the harder, discretionary remedy, reserved for time limits that further processing cannot reach. Its standard is exacting: the applicant must show that all due care required by the circumstances was taken to observe the missed time limit, a fact-specific test the EPO applies strictly, typically requiring a normally satisfactory monitoring system with an isolated, one-off error rather than a systemic failure.

The timing under Rule 136(1) EPC is a two-pronged cap: the request must be filed within two months of the removal of the cause of non-compliance and, in any event, within one year of expiry of the missed time limit. Both prongs must be satisfied, so the effective deadline is the earlier of the two, and the omitted act must be completed and the re-establishment fee paid within the same window. This is the European analogue to the US unintentional-delay revival covered in [Recovering a Missed PCT National Phase Entry via USPTO Restoration Petition](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/recovering-missed-pct-national-phase-via-uspto-restoration-petition/) — but the EPO's "all due care" bar is materially higher than the US "unintentional" standard.

**Operational Action:** For any re-establishment case, docket both prongs — two months from removal of cause and one year from the missed limit — and drive reminders off whichever is earlier, because the one-year outer limit is absolute and cannot be extended.

## Which Periods Are Excluded from Further Processing

The exclusion list in Rule 135(2) EPC is what forces a case onto the re-establishment path. The most consequential excluded period is the 12-month priority period under Article 87(1) — a late priority claim can only be rescued by re-establishment, never further processing. Rule 135(2) also excludes the further-processing period itself and the re-establishment periods (you cannot use further processing to extend these remedies), along with a specific list of Rule-based limits. Encode the exclusions as version-pinned config cited to source, and fail closed on any limit not in the map:

```yaml
# epo_remedies.yaml
# Source: Rule 135(2) EPC exclusions and Rule 136(1) time limits.
# https://www.epo.org/en/legal/epc/2020/r135.html  and  .../r136.html
rule_version: "2026.07.0"
# Periods excluded from further processing -> re-establishment only.
excluded_from_further_processing:
  - PRIORITY_PERIOD          # Art. 87(1) 12-month priority year
  - FURTHER_PROCESSING       # the further-processing period itself
  - REESTABLISHMENT          # the re-establishment periods (Rule 136)
further_processing:
  request_window_months: 2   # from the Rule 112(1) noting of loss of rights
reestablishment:
  from_removal_months: 2     # Rule 136(1) first prong
  outer_limit_months: 12     # Rule 136(1) absolute cap from the missed limit
```

The selector then routes a missed limit to the correct remedy and computes its deadline. The re-establishment deadline is the earlier of the two Rule 136(1) prongs:

```python
from datetime import date
from dataclasses import dataclass
from dateutil.relativedelta import relativedelta

@dataclass(frozen=True)
class RemedyChoice:
    remedy: str
    request_deadline: date

def choose_epo_remedy(
    limit_code: str, missed_limit: date, removal_of_cause: date,
    rule112_noting: date, cfg: dict,
) -> RemedyChoice:
    """Route a missed EPO time limit to further processing or re-establishment."""
    excluded = set(cfg["excluded_from_further_processing"])
    if limit_code not in excluded:
        # No-fault default: 2 months from the Rule 112(1) noting of loss.
        window = cfg["further_processing"]["request_window_months"]
        return RemedyChoice("further_processing", rule112_noting + relativedelta(months=window))
    # Excluded period: re-establishment, earlier of the two Rule 136(1) prongs.
    from_removal = removal_of_cause + relativedelta(months=cfg["reestablishment"]["from_removal_months"])
    outer_limit = missed_limit + relativedelta(months=cfg["reestablishment"]["outer_limit_months"])
    return RemedyChoice("reestablishment", min(from_removal, outer_limit))

CFG = {
    "excluded_from_further_processing": ["PRIORITY_PERIOD", "FURTHER_PROCESSING", "REESTABLISHMENT"],
    "further_processing": {"request_window_months": 2},
    "reestablishment": {"from_removal_months": 2, "outer_limit_months": 12},
}

# A missed priority year is excluded -> re-establishment, capped at 1 year from the limit.
out = choose_epo_remedy("PRIORITY_PERIOD", date(2025, 3, 10), date(2025, 9, 1), date(2025, 5, 2), CFG)
assert out.remedy == "reestablishment"
assert out.request_deadline == date(2025, 11, 1)   # removal + 2 mo, earlier than 2026-03-10
```

**Operational Action:** Treat `epo_remedies.yaml` as code — gate the exclusion list through patent counsel, pin the rule version, and reconcile it against the current EPC Implementing Regulations before each release, since a mis-mapped limit routes a case to the wrong remedy.

## Frequently Asked Questions

<details>
<summary>When should I use further processing instead of re-establishment at the EPO?</summary>
<div class="details-body">
Use further processing whenever the missed limit is not on the Rule 135(2) exclusion list, which covers the great majority of EPO procedural time limits. It is the no-fault default: you complete the omitted act and pay the further-processing fee within two months of the Rule 112(1) noting of loss, with no need to explain why the deadline was missed. Reserve re-establishment for excluded periods like the priority year.
</div>
</details>

<details>
<summary>What is the deadline to request re-establishment of rights?</summary>
<div class="details-body">
Under Rule 136(1) EPC the request must be filed within two months of the removal of the cause of non-compliance and, in any event, within one year of expiry of the missed time limit, with the omitted act completed and the fee paid in the same window. Both prongs must be met, so the effective deadline is the earlier of the two, and the one-year outer limit is absolute.
</div>
</details>

<details>
<summary>Can I use further processing to rescue a missed priority claim?</summary>
<div class="details-body">
No. The 12-month priority period under Article 87(1) EPC is excluded from further processing by Rule 135(2), so a late priority claim can only be pursued through re-establishment of rights under Article 122 EPC, which requires a showing that all due care was taken. Routing a missed priority year to further processing simply fails.
</div>
</details>

<details>
<summary>How does the EPO due-care standard compare to the US unintentional standard?</summary>
<div class="details-body">
The EPO re-establishment standard, all due care required by the circumstances, is materially stricter than the US unintentional-delay standard used for revival under 37 CFR 1.137. Due care generally requires a normally satisfactory monitoring system where an isolated error slipped through, whereas the US standard asks only that the entire delay was unintentional. A firm should not assume a case that qualifies in the US will qualify at the EPO.
</div>
</details>

## Related

- [EPO Register Sync Architecture](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/epo-register-sync-architecture/) — the pipeline that surfaces the missed-limit and Rule 112(1) noting events these remedies respond to.
- [USPTO vs EPO National Phase Entry Differences](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/uspto-vs-epo-national-phase-entry-differences/) — where a missed EPO regional entry lands, and its further-processing cure.
- [Recovering a Missed PCT National Phase Entry via USPTO Restoration Petition](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/recovering-missed-pct-national-phase-via-uspto-restoration-petition/) — the US counterpart remedies under the unintentional standard.
- [PCT National Phase Entry Rules](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/pct-national-phase-entry-rules/) — the entry engine whose restoration flags feed these recovery paths.

↑ Back to [EPO Register Sync Architecture](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/epo-register-sync-architecture/)

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "Choose between EPO further processing and re-establishment of rights",
  "description": "Route a missed EPO time limit to the correct remedy: further processing under Article 121 and Rule 135 for most limits, or re-establishment under Article 122 and Rule 136 for periods excluded by Rule 135(2).",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Check the Rule 135(2) exclusion list", "text": "Determine whether the missed time limit is excluded from further processing; the priority year and the further-processing and re-establishment periods are excluded."},
    {"@type": "HowToStep", "position": 2, "name": "Default to further processing", "text": "For a non-excluded limit, complete the omitted act and pay the further-processing fee within two months of the Rule 112(1) noting of loss of rights, with no fault showing needed."},
    {"@type": "HowToStep", "position": 3, "name": "Use re-establishment for excluded periods", "text": "For an excluded period such as the priority year, file a reasoned request showing all due care, complete the act, and pay the re-establishment fee."},
    {"@type": "HowToStep", "position": 4, "name": "Compute the re-establishment deadline", "text": "Take the earlier of two months from removal of the cause of non-compliance and one year from expiry of the missed time limit under Rule 136(1), treating the one-year cap as absolute."},
    {"@type": "HowToStep", "position": 5, "name": "Version-pin the remedy config", "text": "Encode the exclusion list and windows as version-pinned configuration cited to the EPC, gate changes through patent counsel, and fail closed on any unmapped limit."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "When should I use further processing instead of re-establishment at the EPO?", "acceptedAnswer": {"@type": "Answer", "text": "Use further processing whenever the missed limit is not on the Rule 135(2) exclusion list, which covers most EPO procedural limits. It is the no-fault default: complete the omitted act and pay the further-processing fee within two months of the Rule 112(1) noting. Reserve re-establishment for excluded periods like the priority year."}},
    {"@type": "Question", "name": "What is the deadline to request re-establishment of rights?", "acceptedAnswer": {"@type": "Answer", "text": "Under Rule 136(1) EPC the request must be filed within two months of removal of the cause of non-compliance and within one year of expiry of the missed time limit, with the act completed and fee paid in the same window. Both prongs must be met, so the effective deadline is the earlier of the two."}},
    {"@type": "Question", "name": "Can I use further processing to rescue a missed priority claim?", "acceptedAnswer": {"@type": "Answer", "text": "No. The 12-month priority period under Article 87(1) is excluded from further processing by Rule 135(2), so a late priority claim can only be pursued through re-establishment of rights under Article 122 EPC, which requires a showing that all due care was taken."}},
    {"@type": "Question", "name": "How does the EPO due-care standard compare to the US unintentional standard?", "acceptedAnswer": {"@type": "Answer", "text": "The EPO all-due-care standard for re-establishment is materially stricter than the US unintentional-delay standard for revival under 37 CFR 1.137. Due care generally requires a normally satisfactory monitoring system with an isolated error, whereas the US standard asks only that the entire delay was unintentional."}}
  ]
}
</script>
