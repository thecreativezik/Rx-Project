"use client";

import { useEffect, useState } from "react";

type Row = {
  id: string;
  scheduledFor: string;
  status: string;
  medicationRequest: {
    medicationDisplay: string;
    pharmacyStatus: string;
  };
  patient: { givenName: string; familyName: string };
};

export default function MarPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    const r = await fetch("/api/mar");
    setRows(await r.json());
  }

  useEffect(() => {
    void load();
  }, []);

  async function act(id: string, action: "administer" | "not_given") {
    setMsg(null);
    const r = await fetch(`/api/mar/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        notGivenReason: action === "not_given" ? "Held per nursing judgment (demo)" : undefined,
      }),
    });
    const d = await r.json();
    if (!r.ok) {
      setMsg(d.error || "Failed");
      return;
    }
    setMsg("Updated");
    void load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">MAR (lite)</h1>
        <p className="text-slate-600">
          Due / overdue administrations · pharmacy-approved orders only — nursing or admin role.
        </p>
      </div>
      {msg && <p className="text-sm text-amber-800">{msg}</p>}
      <ul className="space-y-3">
        {rows.map((r) => (
          <li
            key={r.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div>
              <p className="font-medium text-slate-900">{r.medicationRequest.medicationDisplay}</p>
              <p className="text-sm text-slate-600">
                {r.patient.givenName} {r.patient.familyName} · scheduled{" "}
                {new Date(r.scheduledFor).toLocaleString()}
              </p>
              <p className="mt-1 text-xs">
                <span
                  className={
                    r.status === "overdue"
                      ? "font-semibold text-red-700"
                      : r.status === "due"
                        ? "font-semibold text-amber-700"
                        : "text-slate-600"
                  }
                >
                  {r.status}
                </span>
                <span className="text-slate-500"> · pharmacy {r.medicationRequest.pharmacyStatus}</span>
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="rounded-md bg-teal-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-teal-800"
                onClick={() => void act(r.id, "administer")}
              >
                Mark given
              </button>
              <button
                type="button"
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-800 hover:bg-slate-50"
                onClick={() => void act(r.id, "not_given")}
              >
                Not given
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
