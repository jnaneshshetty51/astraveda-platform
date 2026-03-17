import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { withAuth, parseJson, jsonError } from "@/lib/api";

const createSchema = z.object({
  scheduleId: z.string().cuid(),
  clientId: z.string().cuid(),
  status: z.enum(["ACTIVE", "WAITLISTED", "CANCELLED"]).optional(),
  autoPresent: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  return withAuth(async ({ session }) => {
    const clientId = req.nextUrl.searchParams.get("clientId") ?? undefined;
    const enrollments = await prisma.enrollment.findMany({
      where: {
        tenantId: session.tenantId,
        clientId,
      },
      include: { schedule: { include: { classType: true } }, client: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ ok: true, enrollments });
  });
}

export async function POST(req: NextRequest) {
  return withAuth(async ({ session }) => {
    const { data, error } = await parseJson(req, createSchema);
    if (error || !data) return jsonError("Invalid input", 400);

    // ensure schedule belongs to tenant
    const schedule = await prisma.classSchedule.findFirst({
      where: { id: data.scheduleId, tenantId: session.tenantId },
      select: { id: true },
    });
    if (!schedule) return jsonError("Schedule not found", 404);

    // ensure client belongs to tenant
    const client = await prisma.client.findFirst({
      where: { id: data.clientId, tenantId: session.tenantId },
      select: { id: true },
    });
    if (!client) return jsonError("Client not found", 404);

    const enrollment = await prisma.enrollment.create({
      data: {
        tenantId: session.tenantId,
        scheduleId: data.scheduleId,
        clientId: data.clientId,
        status: data.status ?? "ACTIVE",
        autoPresent: data.autoPresent ?? false,
      },
    }).catch((err) => {
      if ((err as any).code === "P2002") return null;
      throw err;
    });

    if (!enrollment) return jsonError("Enrollment already exists", 409);

    return NextResponse.json({ ok: true, enrollment });
  });
}

