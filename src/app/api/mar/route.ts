import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const patientId = url.searchParams.get("patientId");
  const rows = await prisma.medicationAdministration.findMany({
    where: patientId ? { patientId } : {},
    orderBy: { scheduledFor: "asc" },
    include: { medicationRequest: true, patient: true },
  });
  return NextResponse.json(rows);
}
