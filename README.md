# Smart Clinical OS — MVP demo

Assistive clinical decision support with a **FHIR-minded data model** (Patient, Encounter, Condition, Observation, MedicationRequest, MedicationAdministration, Task, AuditEvent, pharmacy interventions). **Synthetic data only** — single seeded pediatric malaria case for demonstration. **Not for clinical use.**

## Setup

From the repository root:

```bash
npm install
npx prisma migrate dev
npm run dev
```

- Configure `.env` with `DATABASE_URL="file:./dev.db"` (see `.env.example`). Prisma resolves the SQLite path relative to the `prisma/` directory.
- `prisma migrate dev` applies migrations and, with the configured seed script, loads the synthetic demo patient.
- Open [http://localhost:3000](http://localhost:3000) and use the **role switcher** (clinician, nurse, pharmacist, admin).
- Reset data anytime: `npx prisma migrate reset` (recreates DB and re-seeds) or `npm run db:seed` after migrations.

Optional helpers: `npm run db:studio`, `npm run db:push` (prototyping without migrations — prefer migrate for this repo).

Production build:

```bash
npm run build
npm start
```

## Features (vertical slice)

| Area | Behavior |
| ---- | --------- |
| **Chart** | Structured patient view; problems; encounter; FHIR Observation vitals; medication orders |
| **CPOE** | Pediatric weight and allergy checks; duplicate therapy and stub drug–interaction paths with acknowledgement fields (`src/lib/cpoe.ts`) |
| **Pharmacy** | Verification queue with documented **interventions**; approve/reject with rationale; audited |
| **MAR (lite)** | Due/overdue administrations; gated by pharmacy approval in APIs |
| **Tasks** | Nursing task board; status updates audited |
| **Audit** | Actions with JSON snapshots plus override and pharmacy rationales |

## Documentation

| File | Topics |
| ---- | ------- |
| [`docs/SMART_CLINICAL_OS_PLAN.md`](docs/SMART_CLINICAL_OS_PLAN.md) | **Full product and build plan** (strategy, MVP scope, AI boundaries)—start here for agent context |
| `docs/CLINICAL_GOVERNANCE.md` | Alert tiers, formulary stewardship, override taxonomy, safety KPI framing |
| `ARCHITECTURE.md` | Rules vs LLM boundaries, citations, audit model |
| `METRICS.md` | Pilot KPI suggestions |
| `ROADMAP.md` | Phase 2 interoperability and integrations |

## Stack

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Prisma ORM, SQLite.
