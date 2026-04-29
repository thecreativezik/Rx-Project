# Clinical governance — Smart Clinical OS MVP

Operational policy for alerts, formulary stewardship, overrides, and safety measurement in this **demonstration** system. Align with institutional policy before any pilot with real PHI.

---

## Alert policy tiers

| Tier | Label       | Typical response                                             | Routing (demo intent)                                      |
| ---- | ----------- | ------------------------------------------------------------ | ---------------------------------------------------------- |
| A    | Blocking    | Order cannot proceed until overridden with reason OR data corrected | CPOE: pediatric weight absent; documented allergy clash    |
| B    | High / warn | Explicit acknowledgment plus free-text rationale             | Duplicate active therapy same code (demo rule)             |
| C    | Information | Visible in UI but does not gate signing by default           | Stub drug–interaction flag (non-blocking in scaffold)       |

Clinical leadership defines promotion/demotion of alerts by medication class and care setting before production pilots.

---

## Formulary stewardship

- **`FormularyEntry`** represents approved therapy lines with **`rulesJson`** (e.g. pediatric weight required, dosing caps). Changes are owned by pharmacy and therapeutics (P&T analog), versioned externally to this codebase in a real rollout.
- **Off-formulary** or special-access agents (stub: injectable artesunate) require pharmacist verification and rationale (see MAR/CPOE flow).
- The demo seed includes African pediatric malaria pathways as synthetic context only—not prescriptive guidance for any locale.

---

## Override taxonomy

Overrides are **always** paired with a human-entered reason where the action could cause patient harm if wrong.

| Code / pattern            | Meaning                                   | Persisted fields (MedicationRequest)                      |
| ------------------------- | ----------------------------------------- | --------------------------------------------------------- |
| Weight unavailable        | No weight recorded; clinical justification | `weightMissingDeclared`, `weightMissingReason`           |
| Allergy ack               | Prescriber accepts risk despite profile   | `allergyAcknowledged`, `allergyOverrideReason`            |
| Duplicate therapy ack     | Intentional duplicate active order          | `duplicateTherapyAcknowledged`, `duplicateOverrideReason` |
| Interaction stub ack      | Demo DDI stub                             | `interactionAcknowledged`, `interactionOverrideReason`    |
| Pharmacy decision         | Verification outcome rationale            | `pharmacyDecisionReason`                                   |

AUDIT aggregates override text into **`AuditEvent.overrideReason`** for CPOE create events where applicable.

---

## Safety KPI definitions (conceptual — see METRICS.md for pilot targets)

These are **measurable** from audit + pharmacy data in-app:

| KPI                               | Numerator                               | Denominator                                      | Notes                                                   |
| --------------------------------- | ---------------------------------------- | ----------------------------------------------- | ------------------------------------------------------- |
| **Override rate by tier**          | Alerts resolved via override pathway     | Total alerts surfaced (rule fires)               | Interpret with context; lowering blindly is undesirable |
| **Time to pharmacy verification**  | Approved/rejected timestamps vs order created | Orders reaching pharmacy queue                  | SLA proxy for inpatient-like settings                   |
| **MAR delay / missed doses (lite)** | Admin marked overdue/missed vs scheduled | Scheduled administrations in window              | Depends on MAR scheduling fidelity                      |
| **Intervention throughput**       | Pharmacist **`PharmacyIntervention`** logged | Verified orders eligible for pharmacist review | Captures stewardship engagement                         |

---

## Synthetic demonstration guardrails

- Single pediatric demo patient only; treat all data as **non-PHI** training material.
- Rules are **explicit code paths** (`src/lib/cpoe.ts`), not probabilistic generators.
- Documentation and KPIs supplement—not replace—regulatory readiness for real deployments.
