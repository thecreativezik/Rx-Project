"use client";

import { useState } from "react";

type Props = {
  patientId: string;
  encounterId?: string;
  defaultWeightKg: number | null;
};

export function CpoePanel({ patientId, encounterId, defaultWeightKg }: Props) {
  const [medicationCode, setMedicationCode] = useState("rxn-artesunate");
  const [medicationDisplay, setMedicationDisplay] = useState("Artesunate injection (demo)");
  const [dosageText, setDosageText] = useState("2.4 mg/kg IV per protocol — demo");
  const [route, setRoute] = useState("IV");
  const [frequency, setFrequency] = useState("stat per protocol");
  const [weightMissingDeclared, setWeightMissingDeclared] = useState(false);
  const [weightMissingReason, setWeightMissingReason] = useState("");
  const [allergyAcknowledged, setAllergyAcknowledged] = useState(false);
  const [allergyOverrideReason, setAllergyOverrideReason] = useState("");
  const [duplicateTherapyAcknowledged, setDuplicateTherapyAcknowledged] = useState(false);
  const [duplicateOverrideReason, setDuplicateOverrideReason] = useState("");
  const [interactionAcknowledged, setInteractionAcknowledged] = useState(false);
  const [interactionOverrideReason, setInteractionOverrideReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [issues, setIssues] = useState<{ code: string; message: string; severity: string }[]>([]);
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    setMessage(null);
    setIssues([]);
    const res = await fetch("/api/medication-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patientId,
        encounterId,
        medicationCode,
        medicationDisplay,
        dosageText,
        route,
        frequency,
        weightMissingDeclared,
        weightMissingReason,
        allergyAcknowledged,
        allergyOverrideReason,
        duplicateTherapyAcknowledged,
        duplicateOverrideReason,
        interactionAcknowledged,
        interactionOverrideReason,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setMessage(data.error || "Request failed");
      if (Array.isArray(data.issues)) setIssues(data.issues);
      return;
    }
    setMessage("Order placed — pending pharmacy verification.");
    window.location.reload();
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">CPOE (clinician)</h2>
      <p className="mt-1 text-sm text-slate-600">
        Rule checks: pediatric weight, allergy profile, duplicate therapy, stub drug–drug check.
        Use clinician or admin role.
      </p>
      {defaultWeightKg == null && (
        <p className="mt-2 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
          No weight on file — declare missing with reason or update weight in data seed for this demo.
        </p>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-slate-600">Medication code</span>
          <input
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            value={medicationCode}
            onChange={(e) => setMedicationCode(e.target.value)}
          />
        </label>
        <label className="block text-sm">
          <span className="text-slate-600">Display name</span>
          <input
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            value={medicationDisplay}
            onChange={(e) => setMedicationDisplay(e.target.value)}
          />
        </label>
        <label className="col-span-full block text-sm">
          <span className="text-slate-600">Dosage / sig text</span>
          <textarea
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            rows={2}
            value={dosageText}
            onChange={(e) => setDosageText(e.target.value)}
          />
        </label>
        <label className="block text-sm">
          <span className="text-slate-600">Route</span>
          <input
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            value={route}
            onChange={(e) => setRoute(e.target.value)}
          />
        </label>
        <label className="block text-sm">
          <span className="text-slate-600">Frequency</span>
          <input
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            value={frequency}
            onChange={(e) => setFrequency(e.target.value)}
          />
        </label>
      </div>

      <fieldset className="mt-6 space-y-3 rounded-lg border border-slate-100 bg-slate-50/80 p-4">
        <legend className="px-1 text-sm font-medium text-slate-800">Overrides</legend>
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            checked={weightMissingDeclared}
            onChange={(e) => setWeightMissingDeclared(e.target.checked)}
          />
          <span>Declare weight unavailable (requires reason)</span>
        </label>
        {weightMissingDeclared && (
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            placeholder="Reason for missing weight"
            value={weightMissingReason}
            onChange={(e) => setWeightMissingReason(e.target.value)}
          />
        )}
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            checked={allergyAcknowledged}
            onChange={(e) => setAllergyAcknowledged(e.target.checked)}
          />
          <span>Acknowledge allergy-related alert with reason</span>
        </label>
        {allergyAcknowledged && (
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            placeholder="Allergy override reason"
            value={allergyOverrideReason}
            onChange={(e) => setAllergyOverrideReason(e.target.value)}
          />
        )}
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            checked={duplicateTherapyAcknowledged}
            onChange={(e) => setDuplicateTherapyAcknowledged(e.target.checked)}
          />
          <span>Acknowledge duplicate therapy warning</span>
        </label>
        {duplicateTherapyAcknowledged && (
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            placeholder="Duplicate therapy reason"
            value={duplicateOverrideReason}
            onChange={(e) => setDuplicateOverrideReason(e.target.value)}
          />
        )}
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            checked={interactionAcknowledged}
            onChange={(e) => setInteractionAcknowledged(e.target.checked)}
          />
          <span>Acknowledge stub interaction warning</span>
        </label>
        {interactionAcknowledged && (
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            placeholder="Interaction override reason"
            value={interactionOverrideReason}
            onChange={(e) => setInteractionOverrideReason(e.target.value)}
          />
        )}
      </fieldset>

      {issues.length > 0 && (
        <ul className="mt-4 space-y-1 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          {issues.map((i) => (
            <li key={i.code}>
              <strong>{i.severity}</strong> · {i.message}
            </li>
          ))}
        </ul>
      )}
      {message && (
        <p className="mt-4 text-sm text-teal-800" role="status">
          {message}
        </p>
      )}

      <button
        type="button"
        onClick={() => void submit()}
        disabled={loading}
        className="mt-4 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-50"
      >
        {loading ? "Submitting…" : "Sign order"}
      </button>
    </section>
  );
}
