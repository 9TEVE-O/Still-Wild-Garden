# Project State

**Last updated:** 2026-12-24 (ACST)
**Inspected main baseline:** `458e24b378b3e7164447f707b46ac4fa5928dd9f` (not the self-referential SHA of this document; resolve HEAD each session)
**Current objective:** Validate the merged camera correction in an isolated public-v4 fixture before any camera publication.

## Last completed step
- Main baseline: security hygiene commit (LICENSE); GitHub Actions [50621481757](https://github.com/9TEVE-O/Still-Wild-Garden/actions/runs/50621481757) reported success at this exact SHA.
- Public camera correction merged in PR #40; physical acceptance remains open.
- Latest recorded public release: v4, with v3 rollback target; not freshly observed today.
- Private proof publication: 10 November, owner-only at publication; current hosted state not freshly observed.

## Immediate next step
- Task: recover exact v4 Sites source and apply only PR #40 camera/UI delta to an isolated fixture.
- Target: web/ camera/UI files identified from PR #40; web/project_docs/CURRENT_BUILD_STATE.md and VALIDATION.md.
- Acceptance: exact baseline and diff recorded; isolated build, camera/persistence checks pass; no live garden writes or publication. Then perform physical Galaxy acceptance (pinch/pan, controls, bubble, accessibility).
- Evidence: record commands, exit results, exact SHA, environment and fixture identity. Do not mark completed on command suggestion alone.

## Blockers / open gates
- Exact v4 editable Sites source and isolated preview access must be recovered.
- Physical Galaxy acceptance and blind growth ordering not passed.
- Background proof: authenticated read-only evidence and isolated native D1 semantics still needed. Original absence-check-001 INCONCLUSIVE; second window not authorised.
- Separate personal ownership remains open.
- No current hosted state inferred from GitHub CI.

## Pending queue
1. Physical Galaxy camera acceptance; record evidence and defects.
2. Background proof read-only reconciliation and isolated provider verification (separate scope).
3. Seek owner decision only for a new publication or absence window after its prerequisites pass.

## Recovery
Read runtime-specific current-state records before work; newer verified records supersede this summary, not locked authority. If interrupted, record exact branch/SHA, changed paths, observed results and remaining action; inspect before retrying. Never replay uncertain effects blindly.
