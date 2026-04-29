import { cookies } from "next/headers";
import { DemoRole } from "@prisma/client";
import { prisma } from "./prisma";

const ROLE_COOKIE = "scos_role";

export const ROLE_OPTIONS: { value: DemoRole; label: string }[] = [
  { value: DemoRole.clinician, label: "Clinician" },
  { value: DemoRole.nurse, label: "Nurse" },
  { value: DemoRole.pharmacist, label: "Pharmacist" },
  { value: DemoRole.admin, label: "Admin" },
];

function parseRole(v: string | undefined): DemoRole {
  if (!v) return DemoRole.clinician;
  const upper = Object.values(DemoRole).find((r) => r === v);
  return upper ?? DemoRole.clinician;
}

export async function getDemoRole(): Promise<DemoRole> {
  const jar = await cookies();
  return parseRole(jar.get(ROLE_COOKIE)?.value);
}

export async function getDemoUser() {
  const role = await getDemoRole();
  const user =
    (await prisma.user.findFirst({ where: { role } })) ??
    (await prisma.user.findFirstOrThrow());
  return { role, user };
}

export { ROLE_COOKIE };
