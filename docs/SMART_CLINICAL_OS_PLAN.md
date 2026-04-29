---
title: Smart Clinical OS — Product and Build Plan
description: Canonical product strategy for agents and contributors. Keeps repository context aligned with implementation goals.
repository_copy: true
---

# Smart Clinical OS — Product and Build Plan

## What the legacy screenshots imply (problem synthesis)

Your photos show a familiar pattern: a **chronological free-text chart** with semi-structured headings (ODQ, vitals, O/E, PLAN, pediatric review blocks), **medications and doses embedded in prose**, **labs as grids** adjacent to **narratives that repeat the same facts**, and **weak data quality signals** (e.g., unrounded vitals, typos like “CEFTRIAZONE”). Clinical risk compounds because the system **does not force discrete, validated fields**, so cross-checks (weight + age + indication + renal function + allergy + duplicate therapy + incomplete order sets) are mostly **human memory**.

That is exactly where a **“Smart OS”** wins: not by replacing judgment, but by making **structure, provenance, and workflow** unavoidable—similar to how [V7 Labs](https://www.v7labs.com/) positions “orchestrate workflows into repeatable systems” with **traceable outputs**—adapted to **patient safety, audit trails, and role-based accountability**.

## Product thesis

**One clinical operating layer** that:

- **Captures care as structured data first** (FHIR-centric), with **narrative where needed**—not narrative-only.
- Runs **always-on assistive checks** (drug–drug, drug–diagnosis fit, dose plausibility vs weight, escalation rules, missing labs, order completeness) with **explainable rationale + citations**.
- Orchestrates **multi-role work** (doctor / nurse / pharmacist / admin) as **state machines** with tasks, SLAs, escalations, and handoffs.
- Provides **operational intelligence**: census, bottlenecks, stock risk, referral CRM, and regulatory reporting without parallel spreadsheets.

Positioning line for v1: **“Clinical Workflow OS with an Audit-grade Safety Copilot”**—not “AI diagnoses.”

## Strategic principles (non-negotiables)

1. **Human-in-the-loop for v1**: suggestions, warnings, and draft orders require **explicit acceptance**; persist **who overrode what and why**.
2. **Evidence-linked suggestions**: every strong recommendation should show **guideline/source links + local formulary rule** (when you add formulary content).
3. **Deterministic safety rail where possible**: dosing calculators, hard stops on known lethal combinations, allergy conflicts—**rules + calculators**, LLM only for **interpretation and drafting**, not for **numeric safety truth** alone.
4. **Auditability**: immutable event log of clinical and operational events; exportable for medico-legal review and quality improvement.
5. **Modular regulation path**: design APIs and documentation so specific modules (e.g., pediatric dosing assistant) can later move to **formal CDS / SaMD** without rewriting the core.

## Who it serves (JTBD summary)

| Role               | Core jobs                                                                          |
| ------------------ | ---------------------------------------------------------------------------------- |
| Clinician          | Fast, safe prescribing; coherent plans; fewer “chart archaeology” minutes          |
| Nurse              | Clear tasks; med administration guardrails; vitals/I-O tracking with alerts       |
| Pharmacist         | Verification queue; intervention workflow; substitution and interaction resolution |
| Admin / management | Real-time census, throughput, incident tracking, compliance reporting              |

(Use a proper JTBD doc in implementation; this table is a shorthand.)

## Platform pillars (V7 analogy mapped to healthcare)

```mermaid
flowchart LR
  subgraph ingest [Capture]
    StructuredUI[Structured_chart_and_orders]
    VoiceOptional[Optional_voice_capture]
  end
  subgraph core [Clinical_Core]
    Fhir[FHIR_services_and_storage]
    Orders[MAR_CPOE_tasks]
  end
  subgraph intel [Assistive_Intelligence]
    Rules[Rules_calcs_hard_stops]
    RAG[Guidelines_formulary_RAG]
    NLP[NLP_note_assist_structuring]
  end
  subgraph ops [Operations]
    CRM[Referral_supply_contact_CRM]
    Reporting[Reports_dashboards]
  end
  ingest --> core
  core --> intel
  intel --> core
  core --> ops
```

- **Workflow agents (conceptual)**: admit → round → order → verify → administer → discharge bundles with dependencies (labs before antibiotic change, pharmacist review before high-risk meds).
- **Knowledge hubs**: connect internal policies, national STGs, hospital formulary, local outbreak advisories—**searchable and cited**.
- **Traceability UI**: “why this alert” with **source spans** (like diligence traceability in finance products).

## Data model direction

- **FHIR R4+** as the **interoperability and mental model** for Patient, Encounter, Observation (vitals), Condition, MedicationRequest, MedicationAdministration, DiagnosticReport, ServiceRequest, PractitionerRole, Organization, Task, etc.
- **Parallel “workflow” tables** for tasks, queues, and operational states not cleanly represented in FHIR alone.
- **Terminology**: SNOMED CT / ICD / LOINC / RxNorm where licenses permit; otherwise start with **national coding sets** + map tables.

## AI scope in v1 (assistive, safe)

**Do now (high ROI, lower regulatory blast radius):**

- **Structured extraction assistant**: draft SOAP sections from clinician shorthand; clinician edits before save.
- **Medication normalization**: map local abbreviations (“PMOL”, “ATBX”) to coded drugs with **confidence + pharmacist review queue** for low confidence.
- **Contradiction surfacing**: “exam suggests otitis; plan has no targeted therapy”; “hyperparasitemia noted; antimalarial course timing unclear”—framed as **questions**, not commands.
- **Reporting copilot**: generate draft discharge summary / handoff from structured facts; cite facts back to entries.

**Defer or gate behind formal validation:**

- Autonomous dosing authority, autonomous prescribing, or “replace clinician judgment” positioning.

**Architecture pattern:** small models + rules for **numeric and categorical safety**; LLM for **language and retrieval**; always return **structured JSON** + **citations** + **confidence** to the UI.

## MVP for a greenfield pilot site (recommended slice)

Ship a **vertical slice** that proves safety + workflow, not breadth:

1. **Patient chart + encounter** with structured vitals and problem list.
2. **CPOE** with allergy/weight/age present-or-explain, duplicate therapy warnings, basic interaction checks (start with a curated rule set, not “everything day one”).
3. **Pharmacy verification queue** with intervention logging.
4. **MAR-lite** (administration recording + overdue alerts).
5. **Task board** for nursing (vitals due, I/O due, dressing due) tied to orders—not free-text reminders only.
6. **Audit log + override reasons**.

**Phased add-ons after MVP stabilizes:** lab integration, radiology orders/reports, inventory, billing hooks, referral CRM, WhatsApp/SMS notifications (common in many markets), offline-tolerant mobile for wards.

## Non-functional requirements

- **Security**: encryption at rest/transit; RBAC/ABAC; break-glass for emergencies; session policies; device posture for clinical workstations.
- **Performance**: sub-second for common chart reads; asynchronous AI suggestions so chart never blocks.
- **Localization**: units (°C), currencies, date formats, multilingual UI, **local drug naming**.
- **Reliability**: clear degradation mode—if AI offline, **core ordering and rules still work**.

## Team and process (what “senior PM” actually buys you)

- **Clinical governance**: small physician + pharmacy committee owning **formulary rules**, alert fatigue budgets, and escalation protocols.
- **Safety monitoring**: adversarial test cases (“pediatric malaria + ear findings + multiple antibiotics”) and continuous eval datasets from de-identified pilot data.
- **Change control**: versioning of clinical content packs (guidelines, hospital policies) with release notes.

## Risks and mitigations

- **Alert fatigue** → tiered severity, sensible defaults, measurable override rates.
- **LLM hallucination in clinical text** → never sole source of truth; structured fields win; RAG with citations.
- **Integration complexity later** → even greenfield should keep **FHIR APIs** so you can **connect labs and national systems** without rework.
- **Liability framing** → product copy, contracts, and logs emphasize **decision support**; keep **override capture**.

## Suggested sequencing (12–18 month horizon, indicative)

- **0–3 months**: MVP vertical slice + pilot workflows + audit + basic rules engine + formulary stub.
- **3–6 months**: Lab integration, richer CDS content packs, pharmacist advanced workflows, operational dashboards.
- **6–12 months**: CRM/referral ops, inventory connectors, advanced analytics; begin **targeted** regulatory assessment for highest-value CDS modules if revenue/market demands it.

## What I did *not* assume

- Specific country regulatory body, licensing for terminology, or payment/integration mandates—you will plug those in as hard requirements when you choose launch markets beyond the pilot site.

---

**Choices locked in for this program:** greenfield pilot site + assistive non-device v1—optimizes for **fast, safe demonstration of value** while preserving a credible path to **regulated modules** later.
