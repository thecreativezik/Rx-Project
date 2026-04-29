import type { Patient, MedicationRequest } from "@prisma/client";

export type Allergy = { substance: string; criticality?: string };

export function parseAllergies(patient: Patient): Allergy[] {
  try {
    const raw = JSON.parse(patient.allergiesJson || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function isPediatric(patient: Patient): boolean {
  const ageMs = Date.now() - new Date(patient.birthDate).getTime();
  const ageYears = ageMs / (365.25 * 24 * 60 * 60 * 1000);
  return ageYears < 18;
}

export type CpoeBlock = { code: string; message: string; severity: "error" | "warning" };

const SULFA_LIKE = ["sulfadoxine", "pyrimethamine", "dapsone"];

export function evaluateCpoe(params: {
  patient: Patient;
  medicationCode: string;
  medicationDisplay: string;
  activeOrders: Pick<MedicationRequest, "id" | "medicationCode" | "medicationDisplay" | "status">[];
  acknowledged?: {
    weightMissing?: boolean;
    weightMissingReason?: string;
    allergy?: boolean;
    allergyReason?: string;
    duplicate?: boolean;
    duplicateReason?: string;
    interaction?: boolean;
    interactionReason?: string;
  };
}): CpoeBlock[] {
  const issues: CpoeBlock[] = [];
  const { patient, medicationCode, medicationDisplay, activeOrders, acknowledged } = params;
  const allergies = parseAllergies(patient);
  const ped = isPediatric(patient);

  if (ped && (patient.weightKg == null || Number.isNaN(patient.weightKg))) {
    if (!acknowledged?.weightMissing || !acknowledged.weightMissingReason?.trim()) {
      issues.push({
        code: "WEIGHT_REQUIRED",
        message:
          "Pediatric patient: document weight or declare weight unavailable with a clinical reason.",
        severity: "error",
      });
    }
  }

  const displayLower = medicationDisplay.toLowerCase();
  const allergyHit = allergies.some((a) => {
    const sub = a.substance.toLowerCase();
    if (displayLower.includes("pyrimethamine") || displayLower.includes("sulfadoxine")) {
      return SULFA_LIKE.some((s) => sub.includes(s.split("/")[0]) || sub.includes("sulfa"));
    }
    return (
      displayLower.includes(sub) ||
      sub.split(" ").some((w) => w.length > 3 && displayLower.includes(w))
    );
  });

  if (allergyHit) {
    if (!acknowledged?.allergy || !acknowledged.allergyReason?.trim()) {
      issues.push({
        code: "ALLERGY",
        message: `Possible conflict with recorded allergy profile (${allergies.map((a) => a.substance).join(", ")}). Acknowledge with reason or adjust therapy.`,
        severity: "error",
      });
    }
  }

  const dup = activeOrders.filter(
    (o) => o.medicationCode === medicationCode && o.status === "active"
  );
  if (dup.length > 0) {
    if (!acknowledged?.duplicate || !acknowledged.duplicateReason?.trim()) {
      issues.push({
        code: "DUPLICATE_THERAPY",
        message: "Duplicate active therapy detected for the same medication code.",
        severity: "warning",
      });
    }
  }

  const hasMacrolide = activeOrders.some((o) =>
    o.medicationDisplay.toLowerCase().includes("macrolide")
  );
  if (medicationCode.includes("artemether") && hasMacrolide) {
    if (!acknowledged?.interaction || !acknowledged.interactionReason?.trim()) {
      issues.push({
        code: "DRUG_INTERACTION_STUB",
        message:
          "Stub interaction check: macrolide-class co-therapy flagged in demo rules (synthetic).",
        severity: "warning",
      });
    }
  }

  return issues;
}

export function blockingErrors(issues: CpoeBlock[]): CpoeBlock[] {
  return issues.filter((i) => i.severity === "error");
}

export function unresolvedWarnings(issues: CpoeBlock[]): CpoeBlock[] {
  return issues.filter((i) => i.severity === "warning");
}
