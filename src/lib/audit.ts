import { AuditAction } from "@prisma/client";
import { prisma } from "./prisma";

export type AuditPayload = {
  action: AuditAction;
  entityType: string;
  entityId?: string | null;
  userId: string;
  summary: string;
  before?: unknown;
  after?: unknown;
  overrideReason?: string | null;
};

export async function logAudit(p: AuditPayload) {
  return prisma.auditEvent.create({
    data: {
      action: p.action,
      entityType: p.entityType,
      entityId: p.entityId ?? undefined,
      userId: p.userId,
      summary: p.summary,
      beforeSnapshot: p.before != null ? JSON.stringify(p.before) : null,
      afterSnapshot: p.after != null ? JSON.stringify(p.after) : null,
      overrideReason: p.overrideReason ?? null,
    },
  });
}
