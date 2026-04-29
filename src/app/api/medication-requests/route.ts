import { NextResponse } from "next/server";
import {
  AuditAction,
  MedRequestStatus,
  MedRequestIntent,
  PharmacyReviewStatus,
  DemoRole,
  AdministrationStatus,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getDemoUser } from "@/lib/session";
import { logAudit } from "@/lib/audit";
import { blockingErrors, evaluateCpoe, unresolvedWarnings } from "@/lib/cpoe";

export async function POST(request: Request) {
  const { user, role } = await getDemoUser();
  if (role !== DemoRole.clinician && role !== DemoRole.admin) {
    return NextResponse.json({ error: "Clinician or admin only" }, { status: 403 });
  }

  const body = await request.json();
  const {
    patientId,
    encounterId,
    medicationCode,
    medicationDisplay,
    dosageText,
    route,
    frequency,
    weightMissingDeclared,
    weightMissingReason,
    allergyAcknowledged,
    allergyOverrideReason,
    duplicateTherapyAcknowledged,
    duplicateOverrideReason,
    interactionAcknowledged,
    interactionOverrideReason,
  } = body;

  if (!patientId || !medicationCode || !medicationDisplay || !dosageText || !route || !frequency) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const patient = await prisma.patient.findUnique({ where: { id: patientId } });
  if (!patient) return NextResponse.json({ error: "Patient not found" }, { status: 404 });

  const activeOrders = await prisma.medicationRequest.findMany({
    where: { patientId, status: MedRequestStatus.active },
    select: { id: true, medicationCode: true, medicationDisplay: true, status: true },
  });

  const ack = {
    weightMissing: weightMissingDeclared,
    weightMissingReason,
    allergy: allergyAcknowledged,
    allergyReason: allergyOverrideReason,
    duplicate: duplicateTherapyAcknowledged,
    duplicateReason: duplicateOverrideReason,
    interaction: interactionAcknowledged,
    interactionReason: interactionOverrideReason,
  };

  const issues = evaluateCpoe({
    patient,
    medicationCode,
    medicationDisplay,
    activeOrders,
    acknowledged: ack,
  });

  const errs = blockingErrors(issues);
  if (errs.length > 0) {
    return NextResponse.json({ error: "CPOE checks failed", issues }, { status: 422 });
  }

  const warns = unresolvedWarnings(issues);
  if (warns.length > 0) {
    return NextResponse.json(
      { error: "Resolve duplicate/interaction acknowledgments", issues },
      { status: 422 }
    );
  }

  const beforePatient = { weightKg: patient.weightKg };

  const created = await prisma.medicationRequest.create({
    data: {
      patientId,
      encounterId: encounterId || undefined,
      status: MedRequestStatus.active,
      intent: MedRequestIntent.order,
      medicationCode,
      medicationDisplay,
      dosageText,
      route,
      frequency,
      requesterUserId: user.id,
      weightMissingDeclared: !!weightMissingDeclared,
      weightMissingReason: weightMissingReason || null,
      allergyAcknowledged: !!allergyAcknowledged,
      allergyOverrideReason: allergyOverrideReason || null,
      duplicateTherapyAcknowledged: !!duplicateTherapyAcknowledged,
      duplicateOverrideReason: duplicateOverrideReason || null,
      interactionAcknowledged: !!interactionAcknowledged,
      interactionOverrideReason: interactionOverrideReason || null,
      pharmacyStatus: PharmacyReviewStatus.pending,
    },
  });

  const sched = new Date();
  sched.setHours(sched.getHours() + 1);
  await prisma.medicationAdministration.create({
    data: {
      patientId,
      medicationRequestId: created.id,
      scheduledFor: sched,
      status: AdministrationStatus.scheduled,
    },
  });

  const overrideReason =
    [
      allergyOverrideReason,
      duplicateOverrideReason,
      interactionOverrideReason,
      weightMissingReason,
    ]
      .filter(Boolean)
      .join("; ") || null;

  await logAudit({
    action: AuditAction.create,
    entityType: "MedicationRequest",
    entityId: created.id,
    userId: user.id,
    summary: `CPOE order created: ${medicationDisplay}`,
    before: beforePatient,
    after: created,
    overrideReason,
  });

  return NextResponse.json({ order: created, issues });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const patientId = url.searchParams.get("patientId");
  const where = patientId ? { patientId } : {};
  const rows = await prisma.medicationRequest.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { patient: true },
  });
  return NextResponse.json(rows);
}
