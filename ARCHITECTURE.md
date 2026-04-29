# Architecture — Smart Clinical OS (MVP)

## Design goals

- Deliver a **thin vertical slice**: chart, CPOE checks, pharmacy verification with interventions, MAR-lite, nursing tasks, and an auditable demo role model.
- Separate **deterministic rules** from any future **LLM assist** so policy and liability boundaries stay explicit.

---

## Rules engine vs LLM

| Concern | Rules (code) | Optional future LLM assist |
| ------- | ------------ | -------------------------- |
| Blocking / warn on orders | `evaluateCpoe` in `src/lib/cpoe.ts` | May suggest narrative sig text; **must not bypass** rules |
| Pharmacy verification | Pharmacist-approved state on `MedicationRequest` | May draft clarification questions; pharmacist decides |
| MAR | Scheduling + status gates in API routes | Documentation aid only |

**Invariant:** Anything that gates medication ordering, dispensing, or administration **must remain versioned procedural code or a certified CDS service**, not probabilistic completions.

---

## Citations / evidence

Clinical content in seeded records uses **codes** (LOINC-ish for `Observation`; ICD-10-style for conditions; fictitious formulary identifiers). Evidence strings in this repo are illustrative; production systems should bind citations to authoritative knowledge bases via stable URIs (`CodeSystem.valueSet`, drug knowledge vendor APIs, guideline references).

---

## Audit and events

Significant mutations call `logAudit` (`src/lib/audit.ts`) with:

- `action` (`AuditAction` enum—create/update/approve/reject/overrides as applicable).
- Entity type plus id (`MedicationRequest`, `PharmacyIntervention`, `MedicationAdministration`, `Task`, etc.).
- **before/after JSON snapshots** (serializable payloads) suitable for forensic export—not only human summaries.
- `overrideReason` when the action absorbs prescriber or pharmacist rationale.

Session identity is **`getDemoUser`**, driven by cookie role to first `User` for that **`DemoRole`**. Replace with SSO or OIDC-backed identity in Phase 2 (see `ROADMAP.md`).

---

## Data model (FHIR-minded)

| Entity | FHIR analogue | Notes |
| ------ | ------------- | ----- |
| `Patient`, `Encounter`, `Condition`, `Observation` | FHIR equivalents | Vitals seeded with LOINC-style codes |
| `MedicationRequest` | MedicationRequest | CDS fields plus overrides on same record |
| `MedicationAdministration` | MAR-style events | Lightweight scheduling |
| `Task` | ServiceRequest-like | Nursing board |
| `PharmacyIntervention` | Extensions or Communication patterns | Demo link to pending order |

---

## Runtime stack

Next.js App Router calls Prisma on the server for server components and route handlers; client components POST to **`/api/**`** routes. Cookies carry demo role (`src/lib/session.ts`).
