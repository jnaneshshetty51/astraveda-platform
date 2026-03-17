import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { Prisma } from "@prisma/client";
import { withAuth, parseJson, jsonError } from "@/lib/api";

const createSchema = z.object({
  userId: z.string().cuid(),
  role: z.enum(["STAFF", "MANAGER", "INSTRUCTOR"]),
  salaryType: z.enum(["NONE", "FIXED", "VARIABLE"]).optional(),
  salaryAmount: z.number().optional(),
});

export async function GET() {
  return withAuth(async ({ session }) => {
    const staff = await prisma.membership.findMany({
      where: { tenantId: session.tenantId, role: { in: ["STAFF", "MANAGER"] } },
      include: { user: true, staffProfile: true },
    });
    const instructors = await prisma.membership.findMany({
      where: { tenantId: session.tenantId, role: "INSTRUCTOR" },
      include: { user: true, instructorProfile: true },
    });
    return NextResponse.json({ ok: true, staff, instructors });
  }, { roles: ["OWNER", "MANAGER"] });
}

export async function POST(req: NextRequest) {
  return withAuth(async ({ session }) => {
    const { data, error } = await parseJson(req, createSchema);
    if (error || !data) return jsonError("Invalid input", 400);

    const user = await prisma.user.findUnique({ where: { id: data.userId } });
    if (!user) return jsonError("User not found", 404);

    const membership = await prisma.membership.upsert({
      where: { userId_tenantId: { userId: data.userId, tenantId: session.tenantId } },
      update: { role: data.role as any },
      create: { userId: data.userId, tenantId: session.tenantId, role: data.role as any },
    });

    if (data.role === "INSTRUCTOR") {
      await prisma.instructorProfile.upsert({
        where: { membershipId: membership.id },
        update: {},
        create: { membershipId: membership.id },
      });
    } else {
      await prisma.staffProfile.upsert({
        where: { membershipId: membership.id },
        update: {
          salaryType: (data.salaryType as any) ?? "NONE",
          salaryAmount: data.salaryAmount ?? null,
        },
        create: {
          membershipId: membership.id,
          salaryType: (data.salaryType as any) ?? "NONE",
          salaryAmount: data.salaryAmount ?? null,
        },
      });
    }

    return NextResponse.json({ ok: true, membershipId: membership.id });
  }, { roles: ["OWNER"] });
}

