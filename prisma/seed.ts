import {
  PrismaClient,
  DemoRole,
  EncounterStatus,
  MedRequestStatus,
  MedRequestIntent,
  PharmacyReviewStatus,
  AdministrationStatus,
  TaskStatus,
  AuditAction,
} from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.auditEvent.deleteMany();
  await prisma.medicationAdministration.deleteMany();
  await prisma.pharmacyIntervention.deleteMany();
  await prisma.medicationRequest.deleteMany();
  await prisma.task.deleteMany();
  await prisma.observation.deleteMany();
  await prisma.condition.deleteMany();
  await prisma.encounter.deleteMany();
  await prisma.formularyEntry.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.user.deleteMany();

  const users = await Promise.all([
    prisma.user.create({
      data: { name: "Dr. Ada Okonkwo", role: DemoRole.clinician },
    }),
    prisma.user.create({
      data: { name: "Nurse Chioma", role: DemoRole.nurse },
    }),
    prisma.user.create({
      data: { name: "Pharm. Ibrahim", role: DemoRole.pharmacist },
    }),
    prisma.user.create({
      data: { name: "Admin Sekou", role: DemoRole.admin },
    }),
  ]);

  const [clinician, nurse, pharmacist, admin] = users;

  await prisma.formularyEntry.createMany({
    data: [
      {
        rxNormCode: "rxn-artemether-lumefantrine",
        displayName: "Artemether/Lumefantrine 20/120 mg tablets",
        rulesJson: JSON.stringify({
          pediatricWeightRequired: true,
          maxDailyDoses: 6,
          notes: "WHO first-line for uncomplicated P. falciparum — demo only",
        }),
      },
      {
        rxNormCode: "rxn-paracetamol",
        displayName: "Paracetamol (acetaminophen) oral liquid",
        rulesJson: JSON.stringify({
          pediatricWeightRequired: true,
          maxSingleMgPerKg: 15,
        }),
      },
      {
        rxNormCode: "rxn-artesunate",
        displayName: "Artesunate injection (stub — not on pediatric formulary)",
        rulesJson: JSON.stringify({ formularyAlert: "Requires secondary review in demo" }),
      },
    ],
  });

  const birth = new Date();
  birth.setFullYear(birth.getFullYear() - 5);

  const patient = await prisma.patient.create({
    data: {
      mrn: "SYN-PEDS-MAL-001",
      givenName: "Amina",
      familyName: "Synthetic-Child",
      birthDate: birth,
      gender: "female",
      weightKg: 18.5,
      allergiesJson: JSON.stringify([
        { substance: "Sulfadoxine/Pyrimethamine", criticality: "high" },
      ]),
    },
  });

  const encounter = await prisma.encounter.create({
    data: {
      patientId: patient.id,
      status: EncounterStatus.in_progress,
      classCode: "IMP",
      periodStart: new Date(),
    },
  });

  const now = new Date();

  await prisma.observation.createMany({
    data: [
      {
        patientId: patient.id,
        encounterId: encounter.id,
        code: "8867-4",
        display: "Heart rate",
        valueNumber: 118,
        unit: "/min",
        effectiveAt: new Date(now.getTime() - 45 * 60 * 1000),
      },
      {
        patientId: patient.id,
        encounterId: encounter.id,
        code: "9279-1",
        display: "Respiratory rate",
        valueNumber: 28,
        unit: "/min",
        effectiveAt: new Date(now.getTime() - 45 * 60 * 1000),
      },
      {
        patientId: patient.id,
        encounterId: encounter.id,
        code: "8310-5",
        display: "Body temperature",
        valueNumber: 38.7,
        unit: "Cel",
        effectiveAt: new Date(now.getTime() - 45 * 60 * 1000),
      },
      {
        patientId: patient.id,
        encounterId: encounter.id,
        code: "85354-9",
        display: "Blood pressure systolic component (demo)",
        valueNumber: 96,
        unit: "mm[Hg]",
        effectiveAt: new Date(now.getTime() - 45 * 60 * 1000),
      },
    ],
  });

  await prisma.condition.create({
    data: {
      patientId: patient.id,
      code: "B50.9",
      display: "Plasmodium falciparum malaria, unspecified (synthetic demo)",
      clinicalStatus: "active",
    },
  });

  const order1 = await prisma.medicationRequest.create({
    data: {
      patientId: patient.id,
      encounterId: encounter.id,
      status: MedRequestStatus.active,
      intent: MedRequestIntent.order,
      medicationCode: "rxn-artemether-lumefantrine",
      medicationDisplay: "Artemether/Lumefantrine (co-formulated)",
      dosageText: "1 tablet at hours 0, 8, 24, 36, 48, 60 per weight band — demo simplification: follow local protocol",
      route: "oral",
      frequency: "STAT then q8h x5 per protocol",
      requesterUserId: clinician.id,
      pharmacyStatus: PharmacyReviewStatus.pending,
    },
  });

  await prisma.pharmacyIntervention.create({
    data: {
      medicationRequestId: order1.id,
      category: "formulary",
      summary:
        "Pediatric oral artemether/lumefantine on formulary — confirm weight-based banding with local protocol sheet (synthetic).",
      authorUserId: pharmacist.id,
    },
  });

  const order2 = await prisma.medicationRequest.create({
    data: {
      patientId: patient.id,
      encounterId: encounter.id,
      status: MedRequestStatus.active,
      intent: MedRequestIntent.order,
      medicationCode: "rxn-paracetamol",
      medicationDisplay: "Paracetamol oral liquid",
      dosageText: "15 mg/kg per dose PRN fever",
      route: "oral",
      frequency: "q6h PRN",
      requesterUserId: clinician.id,
      pharmacyStatus: PharmacyReviewStatus.approved,
      pharmacyReviewedAt: new Date(),
      pharmacyReviewerId: pharmacist.id,
      pharmacyDecisionReason: "Seeded approved order for MAR demo",
    },
  });

  const due1 = new Date(now.getTime() + 30 * 60 * 1000);
  const due2 = new Date(now.getTime() - 45 * 60 * 1000);
  const due3 = new Date(now.getTime() + 15 * 60 * 1000);

  await prisma.medicationAdministration.createMany({
    data: [
      {
        patientId: patient.id,
        medicationRequestId: order2.id,
        scheduledFor: due1,
        status: AdministrationStatus.due,
      },
      {
        patientId: patient.id,
        medicationRequestId: order2.id,
        scheduledFor: due2,
        status: AdministrationStatus.overdue,
      },
      {
        patientId: patient.id,
        medicationRequestId: order2.id,
        scheduledFor: due3,
        status: AdministrationStatus.scheduled,
      },
    ],
  });

  await prisma.task.createMany({
    data: [
      {
        patientId: patient.id,
        encounterId: encounter.id,
        title: "Vitals panel (q4h)",
        description: "Temp, HR, RR, BP — pediatric malaria monitoring (stub)",
        code: "VITALS",
        status: TaskStatus.in_progress,
        priority: "urgent",
        ownerUserId: nurse.id,
      },
      {
        patientId: patient.id,
        encounterId: encounter.id,
        title: "Strict intake/output",
        description: "Record oral fluids and urine output each shift (stub)",
        code: "IO",
        status: TaskStatus.requested,
        priority: "routine",
        forRequestId: order1.id,
      },
    ],
  });

  await prisma.auditEvent.create({
    data: {
      action: AuditAction.create,
      entityType: "Seed",
      entityId: "initial",
      userId: admin.id,
      summary: "Database seeded with synthetic pediatric malaria demo case",
      afterSnapshot: JSON.stringify({ patientMrn: patient.mrn }),
    },
  });

  console.log("Seed complete. Synthetic MRN:", patient.mrn);
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
