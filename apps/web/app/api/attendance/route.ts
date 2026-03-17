import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { withAuth, parseJson, jsonError } from "@/lib/api";

const markSchema = z.object({
  scheduleId: z.string().cuid(),
  clientId: z.string().cuid(),
  date: z.string(), // ISO date
  status: z.enum(["PRESENT", "ABSENT", "LATE", "OVERRIDE"]),
  overrideReason: z.string().optional(),
});

const bulkSchema = z.object({
  scheduleId: z.string().cuid(),
  date: z.string(), // ISO date
  entries: z.array(
    z.object({
      clientId: z.string().cuid(),
      status: z.enum(["PRESENT", "ABSENT", "LATE", "OVERRIDE"]),
      overrideReason: z.string().optional(),
    })
  ),
});

export async function GET() {
  return withAuth(async ({ session }) => {
    const items = await prisma.attendance.findMany({
      where: { tenantId: session.tenantId },
      orderBy: { date: "desc" },
      take: 200,
    });
    return NextResponse.json({ ok: true, attendance: items });
  });
}

export async function POST(req: NextRequest) {
  return withAuth(async ({ session }) => {
    const body = await req.json().catch(() => null);

    // Try bulk first
    const bulk = bulkSchema.safeParse(body);
    if (bulk.success) {
      const date = new Date(bulk.data.date);
      const results = [];
      for (const entry of bulk.data.entries) {
        const attendance = await prisma.attendance.upsert({
          where: { scheduleId_clientId_date: { scheduleId: bulk.data.scheduleId, clientId: entry.clientId, date } },
          update: {
            status: entry.status,
            overrideReason: entry.overrideReason,
            markedByMembershipId: session.membershipId,
          },
          create: {
            tenantId: session.tenantId,
            scheduleId: bulk.data.scheduleId,
            clientId: entry.clientId,
            date,
            status: entry.status,
            overrideReason: entry.overrideReason,
            markedByMembershipId: session.membershipId,
          },
        });
        results.push(attendance);
      }

      await prisma.auditLog.create({
        data: {
          tenantId: session.tenantId,
          actorMembershipId: session.membershipId,
          action: "attendance.bulk_mark",
          entity: "attendance",
          entityId: bulk.data.scheduleId,
          metadata: { count: bulk.data.entries.length, date: bulk.data.date },
        },
      });

      return NextResponse.json({ ok: true, attendance: results });
    }

    // Fallback to single
    const { data, error } = markSchema.safeParse(body);
    if (!data || error) return jsonError("Invalid input", 400);

    const attendance = await prisma.attendance.upsert({
      where: { scheduleId_clientId_date: { scheduleId: data.scheduleId, clientId: data.clientId, date: new Date(data.date) } },
      update: {
        status: data.status,
        overrideReason: data.overrideReason,
        markedByMembershipId: session.membershipId,
      },
      create: {
        tenantId: session.tenantId,
        scheduleId: data.scheduleId,
        clientId: data.clientId,
        date: new Date(data.date),
        status: data.status,
        overrideReason: data.overrideReason,
        markedByMembershipId: session.membershipId,
      },
    });

    await prisma.auditLog.create({
      data: {
        tenantId: session.tenantId,
        actorMembershipId: session.membershipId,
        action: "attendance.mark",
        entity: "attendance",
        entityId: attendance.id,
        metadata: data as any,
      },
    });

    return NextResponse.json({ ok: true, attendance });
  });
}

