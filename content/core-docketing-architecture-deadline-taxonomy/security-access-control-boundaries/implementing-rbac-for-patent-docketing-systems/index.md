---
title: "Implementing RBAC for Patent Docketing Systems"
description: "A concrete role-based access control model for patent docketing — paralegal, docketing manager, responsible attorney, external counsel and auditor roles, a view/edit/approve/override/export permission matrix, separation of duties for date overrides, and a Python guard."
slug: implementing-rbac-for-patent-docketing-systems
type: reference
breadcrumb: "Implementing RBAC for Patent Docketing Systems"
datePublished: 2026-07-16
dateModified: 2026-07-16
---

# Implementing RBAC for Patent Docketing Systems

Role-based access control for a patent docketing system is the mapping from a small set of job roles — paralegal, docketing manager, responsible attorney, external counsel, auditor — to an explicit permission matrix over docketing resources, enforced so that no single role can both edit and unilaterally commit a discretionary change to a statutory deadline. This page specifies that matrix, the least-privilege and separation-of-duties rules behind it, and a focused Python guard that enforces it.

It sits beneath the [Security & Access Control Boundaries](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/) reference, which layers attribute-based rules and token scopes on top of the role model built here. Where that page governs *how a token proves a scope*, this one governs *what each role may do* and why the right to override a date must be split across two people. The audit records it produces feed [Malpractice Compliance Reporting](https://www.ip-docketing.com/docket-alerting-escalation-reporting/malpractice-compliance-reporting/), and the reports themselves are generated under the same role controls described in [Exporting Compliance Reports (CSV/XML) for Malpractice Insurers](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/exporting-compliance-reports-csv-xml-for-malpractice-insurers/).

## Roles as the unit of least privilege

RBAC works when roles model actual accountability, not org-chart convenience. Five roles cover a docketing operation, and each maps to a floor of privilege that the matrix then narrows further:

- **Paralegal** — the day-to-day operator. Views and edits routine matter data and proposes deadline changes, but never approves or unilaterally overrides a statutory date.
- **Docketing manager** — supervises the calendar. Approves routine changes, exports compliance data, and may *propose* a discretionary date override, but cannot both propose and commit the same one.
- **Responsible attorney** — bears the professional duty for the matter. Holds the authority to approve and commit a discretionary date override, scoped to matters they are assigned to.
- **External counsel** — outside firm or foreign associate. Read-only visibility, strictly scoped to their own matters, so a shared portal never leaks another client's portfolio.
- **Auditor** — internal risk, compliance, or a malpractice insurer's reviewer. Read-only across the whole docket plus the audit log, and permission to export, but no edit rights whatsoever.

This design applies least privilege as required by control AC-6 of [NIST SP 800-53 Rev. 5](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final): a principal receives only the permissions its role demonstrably needs. The role definitions themselves are the core RBAC construct standardized in the [NIST Role-Based Access Control model](https://csrc.nist.gov/projects/role-based-access-control) — permissions attach to roles, and users acquire permissions solely by being assigned a role, never directly.

**Operational Action:** Assign every user exactly one primary role per matter and grant permissions only through roles. A permission granted directly to a user is invisible to the next access review and is the first thing a malpractice auditor will flag.

## The permission matrix

Permissions are the cross-product of *actions* and *resources*. The actions are **view**, **edit**, **approve**, **override**, and **export**; the resources are the deadline record, matter data, the audit log, and the compliance export. The matrix below states role capability against the actions, with the resource nuance noted inline.

| Role | View | Edit | Approve | Override | Export |
|---|---|---|---|---|---|
| **Paralegal** | ✓ | ✓ routine fields | — | — | — |
| **Docketing manager** | ✓ | ✓ | ✓ routine changes | ◐ propose only | ✓ |
| **Responsible attorney** | ✓ own matters | ✓ own matters | ✓ | ✓ commit | ✓ |
| **External counsel** | ◐ own matters | — | — | — | — |
| **Auditor** | ✓ + audit log | — | — | — | ✓ |

Two cells carry the whole compliance weight. **Override** is the discretionary re-setting of a computed statutory date — the single most dangerous operation in a docketing system, because a wrong override manufactures a missed deadline that looks intentional after the fact. It is split: a docketing manager may *propose* an override (◐), but only a responsible attorney may *commit* it (✓), and the two must be different people. **Export** is confined to roles with a defensible need — manager, attorney, and auditor — because a compliance export carries privileged prosecution data outside the working system.

**Operational Action:** Treat the matrix as version-pinned configuration in the rule registry, not as code branches. A change to any cell ships as a reviewed pull request with legal sign-off, exactly like a deadline rule, so the access posture at any past date is reconstructable.

<svg viewBox="0 0 820 540" role="img" aria-labelledby="rbac-title rbac-desc" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:var(--font-sans,sans-serif);color:var(--text,#1c2230)">
  <title id="rbac-title">Role to permission matrix grid for patent docketing</title>
  <desc id="rbac-desc">A grid with five role rows and five action columns. Rows are paralegal, docketing manager, responsible attorney, external counsel and auditor; columns are View, Edit, Approve, Override and Export. Each cell shows one of three states: a filled teal cell marked grant means the role holds the permission, a filled gold cell marked conditional means the permission is limited to the role's own matters or is propose-only under separation of duties, and a pale cell marked with a dash means no permission. The paralegal may view and edit routine fields only. The docketing manager may view, edit, approve routine changes, export, and only propose an override. The responsible attorney may view, edit and approve on their own matters, commit an override, and export. External counsel may only view their own matters. The auditor may view including the audit log and export, but cannot edit, approve or override. The Override column highlights that proposing and committing a date override are held by different roles.</desc>
  <text x="45" y="40" font-size="12" font-weight="700" letter-spacing="0.04em" fill="currentColor" fill-opacity="0.62">ROLE → PERMISSION MATRIX</text>
  <!-- corner + column header band -->
  <rect x="45" y="60" width="180" height="54" rx="8" fill="var(--ink,#1f3a68)" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.3"/>
  <text x="57" y="84" font-size="10.5" font-weight="700" fill="var(--paper,#fbfaf6)">ROLE</text>
  <text x="57" y="101" font-size="9" fill="var(--paper,#fbfaf6)" fill-opacity="0.8">↓ / action →</text>
  <g>
    <rect x="225" y="60" width="110" height="54" rx="8" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.3"/>
    <text x="280" y="92" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">View</text>
    <rect x="335" y="60" width="110" height="54" rx="8" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.3"/>
    <text x="390" y="92" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">Edit</text>
    <rect x="445" y="60" width="110" height="54" rx="8" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.3"/>
    <text x="500" y="92" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">Approve</text>
    <rect x="555" y="60" width="110" height="54" rx="8" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.3"/>
    <text x="610" y="92" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">Override</text>
    <rect x="665" y="60" width="110" height="54" rx="8" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.3"/>
    <text x="720" y="92" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">Export</text>
  </g>
  <!-- Row labels -->
  <g>
    <rect x="45" y="114" width="180" height="64" rx="8" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.3"/>
    <text x="57" y="150" font-size="11.5" font-weight="600" fill="currentColor">Paralegal</text>
    <rect x="45" y="178" width="180" height="64" rx="8" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.3"/>
    <text x="57" y="214" font-size="11.5" font-weight="600" fill="currentColor">Docketing manager</text>
    <rect x="45" y="242" width="180" height="64" rx="8" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.3"/>
    <text x="57" y="272" font-size="11.5" font-weight="600" fill="currentColor">Responsible</text>
    <text x="57" y="288" font-size="11.5" font-weight="600" fill="currentColor">attorney</text>
    <rect x="45" y="306" width="180" height="64" rx="8" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.3"/>
    <text x="57" y="342" font-size="11.5" font-weight="600" fill="currentColor">External counsel</text>
    <rect x="45" y="370" width="180" height="64" rx="8" fill="var(--paper-2,#f3eedf)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.3"/>
    <text x="57" y="406" font-size="11.5" font-weight="600" fill="currentColor">Auditor</text>
  </g>
  <!-- Cells: teal=grant, gold=conditional, pale=none -->
  <!-- Paralegal row y=114..178 center 146 -->
  <rect x="233" y="122" width="94" height="48" rx="7" fill="var(--teal,#2e6f7a)"/>
  <text x="280" y="151" text-anchor="middle" font-size="11" font-weight="700" fill="var(--paper,#fbfaf6)">grant</text>
  <rect x="343" y="122" width="94" height="48" rx="7" fill="var(--gold,#c9962b)"/>
  <text x="390" y="146" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text,#1c2230)">routine</text>
  <text x="390" y="160" text-anchor="middle" font-size="8.5" fill="var(--text,#1c2230)">fields</text>
  <rect x="453" y="122" width="94" height="48" rx="7" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>
  <text x="500" y="151" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity="0.5">—</text>
  <rect x="563" y="122" width="94" height="48" rx="7" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>
  <text x="610" y="151" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity="0.5">—</text>
  <rect x="673" y="122" width="94" height="48" rx="7" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>
  <text x="720" y="151" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity="0.5">—</text>
  <!-- Manager row y=178..242 center 210 -->
  <rect x="233" y="186" width="94" height="48" rx="7" fill="var(--teal,#2e6f7a)"/>
  <text x="280" y="215" text-anchor="middle" font-size="11" font-weight="700" fill="var(--paper,#fbfaf6)">grant</text>
  <rect x="343" y="186" width="94" height="48" rx="7" fill="var(--teal,#2e6f7a)"/>
  <text x="390" y="215" text-anchor="middle" font-size="11" font-weight="700" fill="var(--paper,#fbfaf6)">grant</text>
  <rect x="453" y="186" width="94" height="48" rx="7" fill="var(--gold,#c9962b)"/>
  <text x="500" y="210" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text,#1c2230)">routine</text>
  <text x="500" y="224" text-anchor="middle" font-size="8.5" fill="var(--text,#1c2230)">changes</text>
  <rect x="563" y="186" width="94" height="48" rx="7" fill="var(--gold,#c9962b)"/>
  <text x="610" y="210" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text,#1c2230)">propose</text>
  <text x="610" y="224" text-anchor="middle" font-size="8.5" fill="var(--text,#1c2230)">only</text>
  <rect x="673" y="186" width="94" height="48" rx="7" fill="var(--teal,#2e6f7a)"/>
  <text x="720" y="215" text-anchor="middle" font-size="11" font-weight="700" fill="var(--paper,#fbfaf6)">grant</text>
  <!-- Attorney row y=242..306 center 274 -->
  <rect x="233" y="250" width="94" height="48" rx="7" fill="var(--gold,#c9962b)"/>
  <text x="280" y="274" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text,#1c2230)">own</text>
  <text x="280" y="288" text-anchor="middle" font-size="8.5" fill="var(--text,#1c2230)">matters</text>
  <rect x="343" y="250" width="94" height="48" rx="7" fill="var(--gold,#c9962b)"/>
  <text x="390" y="274" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text,#1c2230)">own</text>
  <text x="390" y="288" text-anchor="middle" font-size="8.5" fill="var(--text,#1c2230)">matters</text>
  <rect x="453" y="250" width="94" height="48" rx="7" fill="var(--teal,#2e6f7a)"/>
  <text x="500" y="279" text-anchor="middle" font-size="11" font-weight="700" fill="var(--paper,#fbfaf6)">grant</text>
  <rect x="563" y="250" width="94" height="48" rx="7" fill="var(--teal,#2e6f7a)"/>
  <text x="610" y="274" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--paper,#fbfaf6)">commit</text>
  <text x="610" y="288" text-anchor="middle" font-size="8.5" fill="var(--paper,#fbfaf6)">✓</text>
  <rect x="673" y="250" width="94" height="48" rx="7" fill="var(--teal,#2e6f7a)"/>
  <text x="720" y="279" text-anchor="middle" font-size="11" font-weight="700" fill="var(--paper,#fbfaf6)">grant</text>
  <!-- External counsel row y=306..370 center 338 -->
  <rect x="233" y="314" width="94" height="48" rx="7" fill="var(--gold,#c9962b)"/>
  <text x="280" y="338" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text,#1c2230)">own</text>
  <text x="280" y="352" text-anchor="middle" font-size="8.5" fill="var(--text,#1c2230)">matters</text>
  <rect x="343" y="314" width="94" height="48" rx="7" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>
  <text x="390" y="343" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity="0.5">—</text>
  <rect x="453" y="314" width="94" height="48" rx="7" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>
  <text x="500" y="343" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity="0.5">—</text>
  <rect x="563" y="314" width="94" height="48" rx="7" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>
  <text x="610" y="343" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity="0.5">—</text>
  <rect x="673" y="314" width="94" height="48" rx="7" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>
  <text x="720" y="343" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity="0.5">—</text>
  <!-- Auditor row y=370..434 center 402 -->
  <rect x="233" y="378" width="94" height="48" rx="7" fill="var(--teal,#2e6f7a)"/>
  <text x="280" y="402" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--paper,#fbfaf6)">grant</text>
  <text x="280" y="416" text-anchor="middle" font-size="8.5" fill="var(--paper,#fbfaf6)">+ audit log</text>
  <rect x="343" y="378" width="94" height="48" rx="7" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>
  <text x="390" y="407" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity="0.5">—</text>
  <rect x="453" y="378" width="94" height="48" rx="7" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>
  <text x="500" y="407" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity="0.5">—</text>
  <rect x="563" y="378" width="94" height="48" rx="7" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>
  <text x="610" y="407" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity="0.5">—</text>
  <rect x="673" y="378" width="94" height="48" rx="7" fill="var(--teal,#2e6f7a)"/>
  <text x="720" y="407" text-anchor="middle" font-size="11" font-weight="700" fill="var(--paper,#fbfaf6)">grant</text>
  <!-- legend -->
  <line x1="45" y1="458" x2="775" y2="458" stroke="currentColor" stroke-opacity="0.25" stroke-width="1"/>
  <rect x="45" y="474" width="22" height="22" rx="5" fill="var(--teal,#2e6f7a)"/>
  <text x="75" y="490" font-size="10" fill="currentColor">grant — permission held</text>
  <rect x="300" y="474" width="22" height="22" rx="5" fill="var(--gold,#c9962b)"/>
  <text x="330" y="490" font-size="10" fill="currentColor">conditional — own matters / propose-only (SoD)</text>
  <rect x="45" y="504" width="22" height="22" rx="5" fill="var(--paper,#fbfaf6)" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>
  <text x="75" y="520" font-size="10" fill="currentColor">— no permission</text>
  <text x="300" y="520" font-size="10" fill="currentColor" fill-opacity="0.8">Override: manager proposes, a different attorney commits.</text>
</svg>

## Separation of duties for date overrides

A discretionary override changes a computed statutory date to a value a human asserts is correct — for example, when an office corrects a mailing date after the fact. Because the override can move a deadline earlier or later, it must never be a single-actor operation. Separation of duties, control AC-5 of [NIST SP 800-53 Rev. 5](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final), requires that the proposer and the committer be distinct principals. In practice this is a maker-checker (four-eyes) flow: a docketing manager or paralegal proposes the new date with a written justification, and a responsible attorney assigned to the matter reviews and commits it. The system rejects any attempt by one person to do both.

This also reflects the supervising-attorney's professional duty. Under [ABA Model Rule 5.3](https://www.americanbar.org/groups/professional_responsibility/publications/model_rules_of_professional_conduct/rule_5_3_responsibilities_regarding_nonlawyer_assistant/), a lawyer with managerial authority must ensure nonlawyer assistants' work is compatible with the lawyer's professional obligations, so the attorney's commit is not a rubber stamp — it is the point where professional responsibility attaches to the changed date.

## A Python RBAC guard

The enforcement layer is a pure, testable permission check plus a decorator that guards any callable. Permissions are looked up from the role, evaluated against the resource action, and the override path additionally verifies that the committing principal differs from the proposer. The check fails closed: an unknown role or action denies.

```python
from dataclasses import dataclass, field
from enum import Enum
from functools import wraps
from typing import Callable, TypeVar

class Action(str, Enum):
    VIEW = "view"
    EDIT = "edit"
    APPROVE = "approve"
    OVERRIDE = "override"   # commit a discretionary date change
    EXPORT = "export"

class Role(str, Enum):
    PARALEGAL = "paralegal"
    DOCKETING_MANAGER = "docketing_manager"
    RESPONSIBLE_ATTORNEY = "responsible_attorney"
    EXTERNAL_COUNSEL = "external_counsel"
    AUDITOR = "auditor"

# Baseline role → permitted actions. "own-matter" scoping and the override
# split are enforced separately below, never encoded as a broad grant.
ROLE_PERMISSIONS: dict[Role, frozenset[Action]] = {
    Role.PARALEGAL: frozenset({Action.VIEW, Action.EDIT}),
    Role.DOCKETING_MANAGER: frozenset(
        {Action.VIEW, Action.EDIT, Action.APPROVE, Action.EXPORT}
    ),
    Role.RESPONSIBLE_ATTORNEY: frozenset(
        {Action.VIEW, Action.EDIT, Action.APPROVE, Action.OVERRIDE, Action.EXPORT}
    ),
    Role.EXTERNAL_COUNSEL: frozenset({Action.VIEW}),
    Role.AUDITOR: frozenset({Action.VIEW, Action.EXPORT}),
}

# Roles whose VIEW/EDIT are confined to matters they are assigned to.
OWN_MATTER_ONLY: frozenset[Role] = frozenset(
    {Role.EXTERNAL_COUNSEL, Role.RESPONSIBLE_ATTORNEY}
)

@dataclass(frozen=True)
class Principal:
    user_id: str
    role: Role
    assigned_matters: frozenset[str] = field(default_factory=frozenset)

class AccessDenied(PermissionError):
    """Raised on any failed check — the guard always fails closed."""

def can(principal: Principal, action: Action, matter_id: str,
        *, proposer_id: str | None = None) -> bool:
    """Return True only if the role grants the action for this matter.

    Override additionally enforces separation of duties: the committing
    principal must differ from whoever proposed the change.
    """
    permitted = ROLE_PERMISSIONS.get(principal.role, frozenset())
    if action not in permitted:
        return False
    # Least privilege: own-matter roles cannot reach unassigned matters.
    if principal.role in OWN_MATTER_ONLY and matter_id not in principal.assigned_matters:
        return False
    # Separation of duties: the override committer cannot be the proposer.
    if action is Action.OVERRIDE and proposer_id == principal.user_id:
        return False
    return True

F = TypeVar("F", bound=Callable[..., object])

def require(action: Action) -> Callable[[F], F]:
    """Decorator guard: the wrapped function's first two arguments must be
    the acting Principal and the matter_id; override also takes proposer_id."""
    def decorator(func: F) -> F:
        @wraps(func)
        def wrapper(principal: Principal, matter_id: str, *args, **kwargs):
            proposer_id = kwargs.get("proposer_id")
            if not can(principal, action, matter_id, proposer_id=proposer_id):
                raise AccessDenied(
                    f"{principal.role.value} may not {action.value} matter {matter_id}"
                )
            return func(principal, matter_id, *args, **kwargs)
        return wrapper  # type: ignore[return-value]
    return decorator

@require(Action.OVERRIDE)
def commit_deadline_override(principal: Principal, matter_id: str,
                             new_date: str, *, proposer_id: str) -> dict[str, str]:
    # Reaches here only for an assigned attorney who is NOT the proposer.
    return {"matter_id": matter_id, "deadline": new_date, "committed_by": principal.user_id}

# Verify: an attorney cannot commit their own proposed override (fails closed).
# attorney = Principal("at-1", Role.RESPONSIBLE_ATTORNEY, frozenset({"M-42"}))
# commit_deadline_override(attorney, "M-42", "2026-09-01", proposer_id="at-1")  -> AccessDenied
# commit_deadline_override(attorney, "M-42", "2026-09-01", proposer_id="pl-9")  -> ok
```

**Operational Action:** Enforce the guard at the service boundary, not only in the UI. A UI that hides the override button but leaves the endpoint ungated is exactly the gap a compromised paralegal token exploits — the `can()` check must run server-side on every mutating call.

## Least privilege in practice

Least privilege is easy to state and easy to erode. Three disciplines keep it intact. First, run periodic access recertification: on a fixed cadence, the docketing manager and a supervising attorney re-attest every role assignment, and any user with no docketing activity in the window is downgraded. Second, forbid direct user permissions entirely — if a one-off need arises, create or extend a role, review it, and assign it, so the grant is visible to the next audit. Third, scope external counsel to their own matters with an explicit assignment list, never a firm-wide read role, so a shared associate portal cannot enumerate other clients' portfolios.

The auditor role is deliberately read-plus-export with zero write. A malpractice insurer's reviewer must be able to reconstruct the docket and export the compliance record without any ability to alter it — the same tamper-evidence goal the parent [Security & Access Control Boundaries](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/) model enforces with its append-only, hash-chained ledger.

## Known pitfalls

- **Role explosion.** Adding a bespoke role per attorney defeats RBAC. Keep the role set small and use own-matter scoping for per-person restriction.
- **Approve and override conflated.** Approving a routine change and committing a discretionary date override are different rights. Fold them together and you lose the separation of duties that makes an override defensible.
- **UI-only enforcement.** Hiding a control is not access control. Every check must run server-side and fail closed.
- **Auditor with write access.** An auditor who can edit anything cannot certify the record they reviewed. Keep the role strictly read-plus-export.

## Frequently Asked Questions

<details>
<summary>Why split proposing and committing a deadline override across two roles?</summary>
<div class="details-body">
Because a discretionary override moves a statutory date, and a single-actor change to a deadline is the classic manufactured-malpractice risk. Separation of duties, control AC-5 of NIST SP 800-53, requires the proposer and committer to be different principals: a manager or paralegal proposes the new date with justification, and an assigned responsible attorney reviews and commits it. The guard rejects any attempt by one person to do both.
</div>
</details>

<details>
<summary>Should external counsel get a read-only role across the whole docket?</summary>
<div class="details-body">
No. External counsel is scoped to their own assigned matters through an explicit assignment list, never a firm-wide read grant. A shared associate portal with broad read access would let one outside firm enumerate another client's portfolio, so the own-matter check runs on every view and denies access to any matter not on the principal's list.
</div>
</details>

<details>
<summary>Is RBAC alone enough, or do I still need attribute-based rules?</summary>
<div class="details-body">
RBAC sets the baseline: it decides what a role may do at all. Attribute-based rules add context the role cannot express — jurisdiction, deadline criticality, and client data residency — and are layered on top in the Security and Access Control Boundaries model. In a docketing system you need both: RBAC narrows the action space, and ABAC constrains which specific resource a valid role may touch right now.
</div>
</details>

<details>
<summary>What access should a malpractice insurer's auditor be given?</summary>
<div class="details-body">
Read access across the full docket including the audit log, plus permission to export the compliance report, and no edit, approve, or override rights at all. The auditor must be able to reconstruct and export the record without the ability to alter it, which is what lets them certify that what they reviewed matches what the system holds.
</div>
</details>

## Related

- [Security & Access Control Boundaries](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/) — the parent model that layers scopes and attribute rules over these roles.
- [Exporting Compliance Reports (CSV/XML) for Malpractice Insurers](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/exporting-compliance-reports-csv-xml-for-malpractice-insurers/) — the export the manager and auditor roles are permitted to run.
- [Malpractice Compliance Reporting](https://www.ip-docketing.com/docket-alerting-escalation-reporting/malpractice-compliance-reporting/) — the reporting layer these audit records feed.
- [Building a Fallback Routing System for Patent Dockets](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/building-a-fallback-routing-system-for-patent-dockets/) — the degradation path that must preserve these role controls during an outage.

↑ Back to [Security & Access Control Boundaries](https://www.ip-docketing.com/core-docketing-architecture-deadline-taxonomy/security-access-control-boundaries/)

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "Implement role-based access control for a patent docketing system",
  "description": "Define docketing roles, a view/edit/approve/override/export permission matrix, least privilege, and separation of duties for discretionary date overrides, enforced by a Python guard.",
  "step": [
    {"@type": "HowToStep", "position": 1, "name": "Define roles around accountability", "text": "Model paralegal, docketing manager, responsible attorney, external counsel, and auditor roles so permissions attach to roles and users acquire them only by role assignment, following the NIST RBAC model."},
    {"@type": "HowToStep", "position": 2, "name": "Build the permission matrix", "text": "Map each role to view, edit, approve, override, and export over the deadline record, matter data, audit log, and compliance export, scoping own-matter roles explicitly."},
    {"@type": "HowToStep", "position": 3, "name": "Split the override with separation of duties", "text": "Require that a discretionary date override be proposed by one principal and committed by a different assigned attorney, per NIST SP 800-53 control AC-5."},
    {"@type": "HowToStep", "position": 4, "name": "Enforce with a fail-closed guard", "text": "Implement a server-side permission check and decorator that denies unknown roles or actions, enforces own-matter scoping, and rejects a committer who is also the proposer."},
    {"@type": "HowToStep", "position": 5, "name": "Recertify access on a cadence", "text": "Periodically re-attest every role assignment, forbid direct user permissions, and keep the auditor role read-plus-export with no write rights."}
  ]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "Why split proposing and committing a deadline override across two roles?", "acceptedAnswer": {"@type": "Answer", "text": "Because a discretionary override moves a statutory date and a single-actor change is a manufactured-malpractice risk. Separation of duties, NIST SP 800-53 control AC-5, requires proposer and committer to be different principals: a manager or paralegal proposes the date with justification and an assigned attorney reviews and commits it. The guard rejects one person doing both."}},
    {"@type": "Question", "name": "Should external counsel get a read-only role across the whole docket?", "acceptedAnswer": {"@type": "Answer", "text": "No. External counsel is scoped to their own assigned matters through an explicit assignment list, never a firm-wide read grant. A shared associate portal with broad read access would let one outside firm enumerate another client's portfolio, so the own-matter check runs on every view and denies any matter not on the principal's list."}},
    {"@type": "Question", "name": "Is RBAC alone enough, or do I still need attribute-based rules?", "acceptedAnswer": {"@type": "Answer", "text": "RBAC sets the baseline of what a role may do at all. Attribute-based rules add context the role cannot express, such as jurisdiction, deadline criticality, and data residency, and are layered on top. A docketing system needs both: RBAC narrows the action space and ABAC constrains which specific resource a valid role may touch right now."}},
    {"@type": "Question", "name": "What access should a malpractice insurer's auditor be given?", "acceptedAnswer": {"@type": "Answer", "text": "Read access across the full docket including the audit log, plus permission to export the compliance report, and no edit, approve, or override rights. The auditor must reconstruct and export the record without the ability to alter it, which is what lets them certify that what they reviewed matches what the system holds."}}
  ]
}
</script>
