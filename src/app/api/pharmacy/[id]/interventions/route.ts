import { NextResponse } from "next/server";
import { AuditAction, DemoRole, PharmacyReviewStatus } from "@prisma/client";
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

  const body = await request.json().catch(() => ({}));
  const summary = (body.summary as string | undefined)?.trim() ?? "";
  const category = (body.category as string | undefined)?.trim() ?? "clarification";

  if (!summary) {
    return NextResponse.json({ error: "summary required" }, { status: 400 });
  }

  const order = await prisma.medicationRequest.findUnique({ where: { id } });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (order.pharmacyStatus !== PharmacyReviewStatus.pending) {
    return NextResponse.json({ error: "Interventions allowed only while order is pending verification" }, { status: 400 });
  }

  const row = await prisma.pharmacyIntervention.create({
    data: {
      medicationRequestId: id,
      summary,
      category,
      authorUserId: user.id,
    },
  });

  await logAudit({
    action: AuditAction.update,
    entityType: "PharmacyIntervention",
    entityId: row.id,
    userId: user.id,
    summary: `Pharmacy intervention logged on ${order.medicationDisplay}: ${summary}`,
    before: null,
    after: row,
  });

  return NextResponse.json(row);
}
