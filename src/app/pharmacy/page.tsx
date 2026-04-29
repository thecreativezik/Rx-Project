"use client";

import { useEffect, useState } from "react";

type Intervention = {
  id: string;
  category: string;
  summary: string;
  createdAt: string;
};

type Row = {
  id: string;
  medicationDisplay: string;
  dosageText: string;
  pharmacyStatus: string;
  patient: { givenName: string; familyName: string; mrn: string };
  pharmacyInterventions: Intervention[];
};

const INTERVENTION_CATEGORIES = [
  { value: "dose_review", label: "Dose review" },
  { value: "formulary", label: "Formulary" },
  { value: "clarification", label: "Clarification request" },
  { value: "allergy_review", label: "Allergy review" },
  { value: "duplicate_review", label: "Duplicate therapy" },
];

export default function PharmacyPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [newInterventions, setNewInterventions] = useState<Record<string, { summary: string; category: string }>>({});

  async function load() {
    const r = await fetch("/api/pharmacy");
    setRows(await r.json());
  }

  useEffect(() => {
    void load();
  }, []);

  async function decide(id: string, decision: "approve" | "reject") {
    setMsg(null);
    const r = await fetch(`/api/pharmacy/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision, reason }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      setMsg(d.error || "Failed");
      return;
    }
    setReason("");
    setMsg(`${decision === "approve" ? "Approved" : "Rejected"}`);
    void load();
  }

  async function addIntervention(orderId: string) {
    setMsg(null);
    const iv = newInterventions[orderId];
    const summary = iv?.summary?.trim() ?? "";
    const category = iv?.category ?? "clarification";
    if (!summary) {
      setMsg("Enter intervention text");
      return;
    }
    const r = await fetch(`/api/pharmacy/${orderId}/interventions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ summary, category }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      setMsg(d.error || "Failed");
      return;
    }
    setNewInterventions((prev) => ({ ...prev, [orderId]: { summary: "", category: "clarification" } }));
    setMsg("Intervention recorded");
    void load();
  }

  function setIv(orderId: string, patch: Partial<{ summary: string; category: string }>) {
    setNewInterventions((prev) => ({
      ...prev,
      [orderId]: { ...{ summary: "", category: "clarification" }, ...prev[orderId], ...patch },
    }));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Pharmacy verification</h1>
        <p className="text-slate-600">
          Pending medication requests with pharmacist interventions · use pharmacist or admin role for decisions.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <label className="min-w-[240px] flex-1 text-sm">
          <span className="text-slate-600">Decision reason (required for approve/reject)</span>
          <input
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Clinical or operational rationale"
          />
        </label>
      </div>
      {msg && <p className="text-sm text-teal-800">{msg}</p>}

      <ul className="space-y-3">
        {rows.length === 0 && (
          <li className="rounded-xl border border-slate-200 bg-white p-6 text-center text-slate-500">
            No pending orders.
          </li>
        )}
        {rows.map((o) => (
          <li
            key={o.id}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-slate-900">{o.medicationDisplay}</p>
                <p className="text-sm text-slate-600">{o.dosageText}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {o.patient.givenName} {o.patient.familyName} · {o.patient.mrn}
                </p>
                {o.pharmacyInterventions.length > 0 && (
                  <ul className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                    <li className="text-xs font-semibold uppercase tracking-wide text-slate-600">Interventions</li>
                    {o.pharmacyInterventions.map((iv) => (
                      <li key={iv.id} className="rounded-md bg-slate-50 px-3 py-2 text-sm">
                        <span className="text-xs uppercase text-teal-800">{iv.category}</span>
                        <p className="text-slate-800">{iv.summary}</p>
                        <p className="text-xs text-slate-500">{new Date(iv.createdAt).toLocaleString()}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  className="rounded-md bg-teal-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-teal-800"
                  onClick={() => void decide(o.id, "approve")}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-800 hover:bg-red-100"
                  onClick={() => void decide(o.id, "reject")}
                >
                  Reject
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-end gap-2 border-t border-slate-100 pt-4">
              <label className="sr-only" htmlFor={`cat-${o.id}`}>
                Category
              </label>
              <select
                id={`cat-${o.id}`}
                className="rounded-md border border-slate-300 px-2 py-2 text-sm"
                value={newInterventions[o.id]?.category ?? "clarification"}
                onChange={(e) => setIv(o.id, { category: e.target.value })}
              >
                {INTERVENTION_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
              <input
                className="min-w-[200px] flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
                placeholder="Add pharmacist intervention (e.g., dose clarification)"
                value={newInterventions[o.id]?.summary ?? ""}
                onChange={(e) => setIv(o.id, { summary: e.target.value })}
              />
              <button
                type="button"
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
                onClick={() => void addIntervention(o.id)}
              >
                Log intervention
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
