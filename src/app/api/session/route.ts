import { NextResponse } from "next/server";
import { DemoRole } from "@prisma/client";
import { ROLE_COOKIE, ROLE_OPTIONS } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { AuditAction } from "@prisma/client";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const role = body.role as DemoRole | undefined;
  if (!role || !ROLE_OPTIONS.some((o) => o.value === role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  const user = await prisma.user.findFirst({ where: { role } });
  if (user) {
    await logAudit({
      action: AuditAction.session_role_change,
      entityType: "Session",
      entityId: user.id,
      userId: user.id,
      summary: `Demo session role set to ${role}`,
      after: { role },
    });
  }

  const res = NextResponse.json({ ok: true, role });
  res.cookies.set(ROLE_COOKIE, role, {
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    sameSite: "lax",
  });
  return res;
}

export async function GET() {
  const jar = await import("next/headers").then((m) => m.cookies());
  const role = (jar.get(ROLE_COOKIE)?.value as DemoRole) || DemoRole.clinician;
  const user = await prisma.user.findFirst({ where: { role } });
  return NextResponse.json({ role, user });
}
