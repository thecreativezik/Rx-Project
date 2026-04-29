import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CpoePanel } from "@/components/CpoePanel";

export default async function PatientChartPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const patient = await prisma.patient.findUnique({
    where: { id },
    include: {
      encounters: { orderBy: { periodStart: "desc" } },
      conditions: true,
      observations: { orderBy: { effectiveAt: "desc" }, take: 20 },
      medicationRequests: { orderBy: { createdAt: "desc" } },
      tasks: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!patient) notFound();

  let allergies: { substance: string; criticality?: string }[] = [];
  try {
    allergies = JSON.parse(patient.allergiesJson || "[]");
  } catch {
    allergies = [];
  }

  const activeEncounter = patient.encounters.find((e) => e.status === "in_progress") ?? patient.encounters[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            {patient.givenName} {patient.familyName}
          </h1>
          <p className="text-slate-600">MRN {patient.mrn} · Synthetic record</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm shadow-sm">
          <p>
            <span className="text-slate-500">Weight:</span>{" "}
            <span className="font-medium">
              {patient.weightKg != null ? `${patient.weightKg} kg` : "—"}
            </span>
          </p>
          <p className="mt-1">
            <span className="text-slate-500">Allergies:</span>{" "}
            <span className="font-medium">
              {allergies.length ? allergies.map((a) => a.substance).join(", ") : "None recorded"}
            </span>
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Problems · Conditions</h2>
        <ul className="mt-3 space-y-2">
          {patient.conditions.map((c) => (
            <li key={c.id} className="text-sm">
              <span className="font-mono text-xs text-slate-500">{c.code}</span> {c.display}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Encounter</h2>
        {activeEncounter ? (
          <p className="mt-2 text-sm text-slate-700">
            Class {activeEncounter.classCode} · {activeEncounter.status} · started{" "}
            {new Date(activeEncounter.periodStart).toLocaleString()}
          </p>
        ) : (
          <p className="mt-2 text-sm text-slate-500">No encounter</p>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Vitals · Observations</h2>
        <p className="mt-1 text-xs text-slate-500">
          FHIR <code className="rounded bg-slate-100 px-1">Observation</code> subset (LOINC codes). Synthetic demo readings.
        </p>
        {patient.observations.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No vitals documented.</p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-lg border border-slate-100">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-3 py-2">Effective</th>
                  <th className="px-3 py-2">LOINC code</th>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Value</th>
                  <th className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patient.observations.map((o) => (
                  <tr key={o.id}>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                      {new Date(o.effectiveAt).toLocaleString()}
                    </td>
                    <td className="px-3 py-2 font-mono text-xs text-slate-500">{o.code}</td>
                    <td className="px-3 py-2 text-slate-800">{o.display}</td>
                    <td className="px-3 py-2 text-slate-800">
                      {o.valueNumber != null ? (
                        <>
                          {o.valueNumber} {o.unit ?? ""}
                        </>
                      ) : (
                        o.valueText ?? "—"
                      )}
                    </td>
                    <td className="px-3 py-2 text-slate-600">{o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Medication orders</h2>
        <ul className="mt-3 divide-y divide-slate-100">
          {patient.medicationRequests.map((m) => (
            <li key={m.id} className="py-3 text-sm">
              <div className="font-medium text-slate-900">{m.medicationDisplay}</div>
              <div className="text-slate-600">{m.dosageText}</div>
              <div className="mt-1 flex flex-wrap gap-2 text-xs text-slate-500">
                <span>Pharmacy: {m.pharmacyStatus}</span>
                {m.allergyAcknowledged && (
                  <span className="rounded bg-amber-100 px-1.5 text-amber-900">Allergy override</span>
                )}
                {m.duplicateTherapyAcknowledged && (
                  <span className="rounded bg-amber-100 px-1.5 text-amber-900">Duplicate ack</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <CpoePanel
        patientId={patient.id}
        encounterId={activeEncounter?.id}
        defaultWeightKg={patient.weightKg}
      />

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Nursing tasks (read-only)</h2>
        <ul className="mt-3 space-y-2">
          {patient.tasks.map((t) => (
            <li key={t.id} className="text-sm text-slate-700">
              <span className="font-medium">{t.title}</span> · {t.code} · {t.status}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-slate-500">Manage tasks on the Tasks board.</p>
      </section>
    </div>
  );
}
