import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const patientId = url.searchParams.get("patientId");
  const rows = await prisma.task.findMany({
    where: patientId ? { patientId } : {},
    orderBy: { createdAt: "desc" },
    include: { patient: true },
  });
  return NextResponse.json(rows);
}
