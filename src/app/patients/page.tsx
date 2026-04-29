import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function PatientsPage() {
  const patients = await prisma.patient.findMany({
    orderBy: { familyName: "asc" },
    include: {
      encounters: { where: { status: "in_progress" }, take: 1 },
      conditions: { take: 2 },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Patients</h1>
        <p className="text-slate-600">FHIR-shaped records — synthetic demo only.</p>
      </div>
      <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white shadow-sm">
        {patients.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-4 px-4 py-4">
            <div>
              <Link
                href={`/patients/${p.id}`}
                className="font-medium text-teal-800 hover:underline"
              >
                {p.givenName} {p.familyName}
              </Link>
              <p className="text-sm text-slate-600">MRN {p.mrn}</p>
              {p.conditions[0] && (
                <p className="mt-1 text-xs text-slate-500">{p.conditions[0].display}</p>
              )}
            </div>
            <div className="text-right text-sm text-slate-600">
              {p.weightKg != null ? `${p.weightKg} kg` : "Weight not recorded"}
              <br />
              {p.encounters[0] ? `Encounter: ${p.encounters[0].classCode}` : "No active encounter"}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
