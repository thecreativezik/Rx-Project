"use client";

import { useEffect, useState } from "react";
import { TaskStatus } from "@prisma/client";

type Row = {
  id: string;
  title: string;
  code: string;
  status: string;
  priority: string;
  patient: { givenName: string; familyName: string };
};

export default function TasksPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    const r = await fetch("/api/tasks");
    setRows(await r.json());
  }

  useEffect(() => {
    void load();
  }, []);

  async function updateStatus(id: string, status: TaskStatus) {
    setMsg(null);
    const r = await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const d = await r.json();
    if (!r.ok) {
      setMsg(d.error || "Failed");
      return;
    }
    void load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Nursing tasks</h1>
        <p className="text-slate-600">Vitals and I/O stubs from the pediatric malaria pathway.</p>
      </div>
      {msg && <p className="text-sm text-amber-800">{msg}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((t) => (
          <div key={t.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-medium text-slate-900">{t.title}</h2>
                <p className="text-sm text-slate-600">
                  {t.patient.givenName} {t.patient.familyName} · {t.code}
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                {t.status}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className="rounded-md border border-slate-300 px-2 py-1 text-xs hover:bg-slate-50"
                onClick={() => void updateStatus(t.id, TaskStatus.in_progress)}
              >
                In progress
              </button>
              <button
                type="button"
                className="rounded-md bg-teal-700 px-2 py-1 text-xs font-medium text-white hover:bg-teal-800"
                onClick={() => void updateStatus(t.id, TaskStatus.completed)}
              >
                Complete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
