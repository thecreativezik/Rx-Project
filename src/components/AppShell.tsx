"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DemoRole } from "@prisma/client";
import { ROLE_OPTIONS } from "@/lib/session";
import { useEffect, useState } from "react";

const nav = [
  { href: "/", label: "Dashboard" },
  { href: "/patients", label: "Patients" },
  { href: "/pharmacy", label: "Pharmacy" },
  { href: "/mar", label: "MAR" },
  { href: "/tasks", label: "Tasks" },
  { href: "/audit", label: "Audit" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [role, setRole] = useState<DemoRole | null>(null);
  const [userName, setUserName] = useState<string>("");

  useEffect(() => {
    fetch("/api/session")
      .then((r) => r.json())
      .then((d) => {
        setRole(d.role);
        setUserName(d.user?.name ?? "");
      })
      .catch(() => {});
  }, []);

  async function switchRole(next: DemoRole) {
    await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: next }),
    });
    setRole(next);
    window.location.reload();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
          <div>
            <Link href="/" className="text-lg font-semibold tracking-tight text-teal-800">
              Smart Clinical OS
            </Link>
            <p className="text-xs text-slate-500">Demo · synthetic pediatric malaria case · no PHI</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <span className="hidden sm:inline">Role</span>
              <select
                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm"
                value={role ?? ""}
                onChange={(e) => void switchRole(e.target.value as DemoRole)}
              >
                {ROLE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            {userName && (
              <span className="text-sm text-slate-500">
                Acting as <span className="font-medium text-slate-800">{userName}</span>
              </span>
            )}
          </div>
        </div>
        <nav className="border-t border-slate-100 bg-slate-50/80">
          <ul className="mx-auto flex max-w-6xl flex-wrap gap-1 px-2 py-2">
            {nav.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className={`block rounded-md px-3 py-2 text-sm font-medium ${
                    pathname === n.href
                      ? "bg-teal-700 text-white"
                      : "text-slate-700 hover:bg-slate-200/80"
                  }`}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        Human-in-the-loop CDS demo · FHIR-shaped data model · not for clinical use
      </footer>
    </div>
  );
}
