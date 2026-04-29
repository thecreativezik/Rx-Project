import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const limit = Math.min(Number(url.searchParams.get("limit")) || 100, 500);
  const rows = await prisma.auditEvent.findMany({
    orderBy: { occurredAt: "desc" },
    take: limit,
    include: { user: true },
  });
  return NextResponse.json(rows);
}
