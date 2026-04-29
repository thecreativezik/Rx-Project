import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const patients = await prisma.patient.findMany({
    orderBy: { familyName: "asc" },
    include: {
      encounters: { where: { status: "in_progress" }, take: 1 },
      conditions: { take: 3 },
    },
  });
  return NextResponse.json(patients);
}
