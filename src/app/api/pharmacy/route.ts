import { NextResponse } from "next/server";
import { PharmacyReviewStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const pending = await prisma.medicationRequest.findMany({
    where: { pharmacyStatus: PharmacyReviewStatus.pending },
    orderBy: { createdAt: "asc" },
    include: { patient: true, pharmacyInterventions: { orderBy: { createdAt: "desc" } } },
  });
  return NextResponse.json(pending);
}
