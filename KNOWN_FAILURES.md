# Known Failures & Anti-Patterns

Do not repeat failed approaches under the recorded conditions. Regression tests in isolated fixtures are required when relevant; a changed condition must be evidenced before reconsideration.

## FAIL-001: Incomplete absence evidence
- Date: 2026-10-04/05.
- Tried: original 24-hour absence review.
- Failure: INCONCLUSIVE despite saved progress; full view closure and historical scheduler identity not established.
- Rule: no absence PASS from ticks, pings, timestamps or CI alone; preserve original checkpoint.
- Evidence: docs/audits/2026-10-05/; background-proof/project_docs/CURRENT_BUILD_STATE.md.

## FAIL-002: Stale session and checkpoint race
- Date: 2026-10-14.
- Tried: 90-second session freshness threshold and separate closure check/insert.
- Failure: stale unclosed views or concurrent opens could be missed.
- Rule: require recorded closure and atomic checkpoint gate; test isolated fixtures, not hosted gardens.
- Evidence: background-proof/project_docs/CURRENT_BUILD_STATE.md.

## FAIL-003: Timestamp-only event ordering
- Date: 2026-10-19.
- Failure: tied milliseconds and delayed event commits misclassified view activity.
- Rule: retain immutable checkpoint marker and insertion-order semantics; regress both cases.
- Evidence: PR #21; background-proof current-state record. Native hosted semantics remain unverified.

## FAIL-004: Overlapping evolution tick consequences
- Date: 2026-10-13; correction recorded 2026-11-03.
- Failure: losing concurrent tick still saved run/tick/watering records; migration absent from journal.
- Rule: gate all consequences on successful guarded transition; retain migration journal and overlap regression.
- Evidence: web/project_docs/CURRENT_BUILD_STATE.md; web/scripts/verify-evolution.cjs.

## FAIL-005: Publication or simulation treated as acceptance
- Condition: repository CI, local D1 emulator, simulated Wild or receipt-only scheduler run.
- Failure: none proves hosted native execution or full absence.
- Rule: distinguish source, local fixture, deployment, native observations and owner acceptance.
