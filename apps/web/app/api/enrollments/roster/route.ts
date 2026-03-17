import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { withAuth, jsonError } from "@/lib/api";

const querySchema = z.object({
  scheduleId: z.string().cuid(),
});

export async function GET(req: NextRequest) {
  return withAuth(async ({ session }) => {
    const parsed = querySchema.safeParse({
      scheduleId: req.nextUrl.searchParams.get("scheduleId"),
    });
    if (!parsed.success) return jsonError("scheduleId required", 400);

    const schedule = await prisma.classSchedule.findFirst({
      where: { id: parsed.data.scheduleId, tenantId: session.tenantId },
      select: { id: true },
    });
    if (!schedule) return jsonError("Schedule not found", 404);

    const enrollments = await prisma.enrollment.findMany({
      where: { scheduleId: parsed.data.scheduleId, tenantId: session.tenantId },
      include: { client: true },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ ok: true, enrollments });
  });
}

