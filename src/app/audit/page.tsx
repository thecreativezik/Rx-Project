"use client";

import { useEffect, useState } from "react";

type Row = {
  id: string;
  occurredAt: string;
  action: string;
  entityType: string;
  summary: string;
  overrideReason: string | null;
  beforeSnapshot: string | null;
  afterSnapshot: string | null;
  user: { name: string; role: string } | null;
};

export default function AuditPage() {
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    fetch("/api/audit?limit=200")
      .then((r) => r.json())
      .then(setRows)
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Audit log</h1>
        <p className="text-slate-600">
          Significant actions with JSON snapshots and override reasons where applicable.
        </p>
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Entity</th>
              <th className="px-4 py-3">Summary</th>
              <th className="px-4 py-3">Override</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((a) => (
              <tr key={a.id} className="align-top">
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {new Date(a.occurredAt).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {a.user ? (
                    <>
                      {a.user.name}
                      <span className="block text-xs text-slate-500">{a.user.role}</span>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-4 py-3 font-medium text-slate-900">{a.action}</td>
                <td className="px-4 py-3 text-slate-600">{a.entityType}</td>
                <td className="max-w-md px-4 py-3 text-slate-700">{a.summary}</td>
                <td className="max-w-xs px-4 py-3 text-xs text-amber-900">{a.overrideReason ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500">
        Expand payload storage: raw before/after JSON available via API for compliance export (demo).
      </p>
    </div>
  );
}
