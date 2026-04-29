# Pilot KPIs — Smart Clinical OS

Measures below align with `docs/CLINICAL_GOVERNANCE.md` safety KPI definitions and the demo event model (`AuditEvent`, order timestamps).

All targets are **discussion starters** until baseline data exists from staged pilots—this file does not prescribe regulatory acceptance criteria.

---

## Adoption and workflow depth

| Measure | Operational definition |
| ------- | ------------------------ |
| Active chart completeness | Percent of encounters with documented problems, recorded weight or explicit declaration, vitals surfaced as `Observation` rows where applicable |
| CPOE rule exposure | Tier A/B rule fires versus orders submitted (same patient-day) |
| Pharmacist turnaround | Elapsed minutes from `MedicationRequest.createdAt` to `pharmacyReviewedAt` for approved or rejected subsets |

Suggested pilot framing: parallel paper-plus-digital workflows for fixed calendar weeks (site-specific).

---

## Safety proxies (training system)

These do **not** prove clinical harm reduction; they demonstrate that escalation paths are exercised and audited.

| Measure | Definition |
| ------- | ----------- |
| Override completeness | Audit-derived—Tier A pathways without free-text rationale where required |
| Pharmacy reason capture | `pharmacyDecisionReason` present on approvals and rejections |
| Intervention linkage | Pharmacist-created `PharmacyIntervention` rows per complex order class |

---

## MAR-lite

| Measure | Definition |
| ------- | ----------- |
| Timeliness | Overdue administrations cleared within negotiated window |
| Exposure to missed dosing | Rows with status `missed` or `not_given` plus documented rationale |

---

## Reporting hygiene

Export pilot extracts as append-only **`AuditEvent`** JSON with UTC timestamps plus optional workstation hints (`AuditEvent.ipHint` reserved for integrations).
