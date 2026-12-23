# Architecture

Root navigation summary; detailed runtime contracts remain authoritative.

## Runtime boundaries
| Path | Stack / purpose | Storage |
|---|---|---|
| web/ | Public pixel garden; Next 16.4.5, React 19.2.9, TypeScript, vinext/Workers; Node 24 and pnpm 11.25.0 in CI | Separate D1; versioned seed and portable modes |
| background-proof/ | Private Darwin scheduled proof; TypeScript/Workers, finite-state keeper; Node 24 and pnpm 11.25.0 in CI | Separate D1; immutable proof checkpoints; mutable run records (running to succeeded or failed) |
| src/stillwild/ | Experimental Python >=3.11 (CI 3.12), FastAPI, Pydantic, Uvicorn; API and worker; opt-in Wild | SQLite/WAL; isolated real and simulated evidence |

## Directory structure
- web/: public app, lib/, components/, db/, drizzle/, scripts/, project_docs/ and Android adapter.
- background-proof/: separate app, migrations, scripts and project_docs/.
- src/stillwild/: experimental backend; tests/ and scripts/ at root.
- docs/: backend architecture, foundation and audits.
- .github/workflows/: revision-specific CI and scheduler receipts.

## Core invariants
- Observation must not alter persistent garden reality; preserve original seed, birth time and version 1 compatibility. The private proof may record observation evidence in view_sessions and view_events without altering garden reality.
- No cross-runtime data or authority mixing; no simulation presented as real-weather proof.
- Scheduled outcomes and slot markers atomic; bounded catch-up; duplicate attempts do not duplicate consequences.
- No live data mutation for tests. Use isolated fixtures.
- GitHub source updates do not deploy managed Sites. Publication, access changes and new absence windows require scoped owner authority.

## Verification commands
From root after installing Python dev dependencies:
```sh
pytest -q
ruff check src tests scripts/verify-background.py scripts/verify-zone-mutations.py scripts/check-zone-mutation-receipt.py
```
From each web app after `pnpm install --frozen-lockfile`:
```sh
pnpm exec tsc --noEmit
pnpm build
```
From web/: `node scripts/verify-persistence.cjs`, `node scripts/verify-camera.cjs`, `node scripts/verify-camera-controls.cjs`.
From background-proof/: `node scripts/verify-background.cjs`, `node scripts/verify-provenance.cjs`.
Full commands, renderer prerequisites and disposable Wrangler fixture: .github/workflows/test.yml. Local D1 is not hosted D1.

## Canonical references
docs/ARCHITECTURE.md (Python only); docs/EXPERIMENTAL_BACKEND_README.md; web/README.md; web/AGENTS.md; web/project_docs/PROJECT_INDEX.md; background-proof/README.md; both runtime CURRENT_BUILD_STATE.md records.
