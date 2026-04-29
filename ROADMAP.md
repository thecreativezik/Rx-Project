# Roadmap — Phase 2 integrations

Ordered by dependency for expanding beyond this MVP.

---

## Interoperability

- HL7 FHIR R4-aligned API layer for Patient, Encounter, Condition, Observation, MedicationRequest, and MedicationAdministration with SMART on FHIR-aligned auth.
- ADT reconciliation for deduplicating identity feeds.
- Structured lab ingestion as Observation groups with panel-level abnormal-flag handling.

---

## Clinical knowledge automation

- Replace stub interaction duplicate checks with externally maintained pharmacology connectors.
- Dosing engines driven by formulary versioning rather than literal `rulesJson` strings.
- CDS Hooks-style evaluation outside the authoring UI for deterministic remote rule sets.

---

## Operational systems integration

- Inventory and dispensing confirmations post-pharmacy approval.
- Secure messaging escalation for unresolved pharmacist intervention SLAs.
- Replace cookie-based role emulation with SSO group mapping aligned to clinician, nurse, pharmacist, and auditor roles.

---

## Reliability

- Offline capture strategies for wards with intermittent connectivity.
- Telemetry for CDS invocation latency correlated with workload hours.
