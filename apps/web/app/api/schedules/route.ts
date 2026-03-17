import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { withAuth, parseJson, jsonError } from "@/lib/api";

const createSchema = z.object({
  classTypeId: z.string().cuid(),
  instructorMembershipId: z.string().cuid().optional(),
  startTime: z.string(), // ISO
  endTime: z.string(), // ISO
  recurrenceRule: z.string().optional(),
  capacity: z.number().int().positive().max(400).optional(),
  location: z.string().optional(),
});

export async function GET() {
  return withAuth(async ({ session }) => {
    const schedules = await prisma.classSchedule.findMany({
      where: { tenantId: session.tenantId },
      include: { classType: true, instructor: true },
      orderBy: { startTime: "asc" },
    });
    return NextResponse.json({ ok: true, schedules });
  });
}

export async function POST(req: NextRequest) {
  return withAuth(async ({ session }) => {
    const { data, error } = await parseJson(req, createSchema);
    if (error || !data) return jsonError("Invalid input", 400);

    const schedule = await prisma.classSchedule.create({
      data: {
        tenantId: session.tenantId,
        classTypeId: data.classTypeId,
        instructorMembershipId: data.instructorMembershipId,
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
        recurrenceRule: data.recurrenceRule,
        capacity: data.capacity,
        location: data.location,
      },
    });
    return NextResponse.json({ ok: true, schedule });
  });
}

