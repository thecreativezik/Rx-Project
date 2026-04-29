import { NextResponse } from "next/server";
import { AuditAction, AdministrationStatus, DemoRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getDemoUser } from "@/lib/session";
import { logAudit } from "@/lib/audit";

export async function POST(
  request: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  const { user, role } = await getDemoUser();
  if (role !== DemoRole.nurse && role !== DemoRole.admin) {
    return NextResponse.json({ error: "Nurse or admin only" }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const action = (body.action as string) || "administer";
  const notGivenReason = body.notGivenReason as string | undefined;

  const row = await prisma.medicationAdministration.findUnique({
    where: { id },
    include: { medicationRequest: true },
  });
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (row.medicationRequest.pharmacyStatus !== "approved") {
    return NextResponse.json(
      { error: "Order must be pharmacy-approved before administration" },
      { status: 400 }
    );
  }

  let status: AdministrationStatus = AdministrationStatus.administered;
  let administeredAt: Date | null = new Date();
  let reason: string | null = null;

  if (action === "not_given") {
    status = AdministrationStatus.not_given;
    administeredAt = null;
    reason = notGivenReason?.trim() || "Not given (no reason supplied)";
  }

  const updated = await prisma.medicationAdministration.update({
    where: { id },
    data: {
      status,
      administeredAt,
      notGivenReason: action === "not_given" ? reason : null,
      performerUserId: user.id,
    },
  });

  await logAudit({
    action: AuditAction.administer,
    entityType: "MedicationAdministration",
    entityId: id,
    userId: user.id,
    summary: `MAR ${action}: ${row.medicationRequest.medicationDisplay}`,
    before: row,
    after: updated,
    overrideReason: action === "not_given" ? reason : null,
  });

  return NextResponse.json(updated);
}
