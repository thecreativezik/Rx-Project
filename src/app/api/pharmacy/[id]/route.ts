import { NextResponse } from "next/server";
import {
  AuditAction,
  DemoRole,
  PharmacyReviewStatus,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getDemoUser } from "@/lib/session";
import { logAudit } from "@/lib/audit";

export async function POST(
  request: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  const { user, role } = await getDemoUser();
  if (role !== DemoRole.pharmacist && role !== DemoRole.admin) {
    return NextResponse.json({ error: "Pharmacist or admin only" }, { status: 403 });
  }

  const body = await request.json();
  const decision = body.decision as "approve" | "reject" | undefined;
  const reason = (body.reason as string | undefined)?.trim() || "";

  if (!decision || !["approve", "reject"].includes(decision)) {
    return NextResponse.json({ error: "decision must be approve or reject" }, { status: 400 });
  }
  if (!reason) {
    return NextResponse.json({ error: "Reason required for pharmacy verification" }, { status: 400 });
  }

  const existing = await prisma.medicationRequest.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const nextStatus =
    decision === "approve" ? PharmacyReviewStatus.approved : PharmacyReviewStatus.rejected;

  const updated = await prisma.medicationRequest.update({
    where: { id },
    data: {
      pharmacyStatus: nextStatus,
      pharmacyReviewedAt: new Date(),
      pharmacyReviewerId: user.id,
      pharmacyDecisionReason: reason,
    },
  });

  await logAudit({
    action: decision === "approve" ? AuditAction.approve : AuditAction.reject,
    entityType: "MedicationRequest",
    entityId: id,
    userId: user.id,
    summary: `Pharmacy ${decision === "approve" ? "approved" : "rejected"}: ${existing.medicationDisplay}`,
    before: existing,
    after: updated,
    overrideReason: reason,
  });

  return NextResponse.json(updated);
}
