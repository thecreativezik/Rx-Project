import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  const patient = await prisma.patient.findUnique({
    where: { id },
    include: {
      encounters: { orderBy: { periodStart: "desc" } },
      conditions: true,
      medicationRequests: {
        orderBy: { createdAt: "desc" },
        include: { administrations: true },
      },
      tasks: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!patient) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(patient);
}
