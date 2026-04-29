import { NextResponse } from "next/server";
import { AuditAction, DemoRole, TaskStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getDemoUser } from "@/lib/session";
import { logAudit } from "@/lib/audit";

export async function PATCH(
  request: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  const { user, role } = await getDemoUser();
  if (role !== DemoRole.nurse && role !== DemoRole.admin) {
    return NextResponse.json({ error: "Nurse or admin only" }, { status: 403 });
  }

  const body = await request.json();
  const status = body.status as TaskStatus | undefined;
  if (!status || !Object.values(TaskStatus).includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const existing = await prisma.task.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const updated = await prisma.task.update({
    where: { id },
    data: {
      status,
      ownerUserId: body.ownerUserId ?? user.id,
    },
  });

  await logAudit({
    action: AuditAction.update,
    entityType: "Task",
    entityId: id,
    userId: user.id,
    summary: `Task ${id} → ${status}`,
    before: existing,
    after: updated,
  });

  return NextResponse.json(updated);
}
