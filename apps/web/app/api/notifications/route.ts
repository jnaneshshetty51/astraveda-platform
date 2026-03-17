import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { withAuth, parseJson, jsonError } from "@/lib/api";

const createSchema = z.object({
  type: z.enum(["PAYMENT_DUE", "CLASS_REMINDER", "ABSENCE_FOLLOWUP", "BROADCAST"]),
  channel: z.enum(["INAPP", "EMAIL", "PUSH", "WEBHOOK", "WHATSAPP_HOOK"]),
  payload: z.record(z.any()),
  targetClientId: z.string().cuid().optional(),
  scheduleId: z.string().cuid().optional(),
  templateId: z.string().optional(),
});

export async function GET() {
  return withAuth(async ({ session }) => {
    const notifications = await prisma.notification.findMany({
      where: { tenantId: session.tenantId },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return NextResponse.json({ ok: true, notifications });
  });
}

export async function POST(req: NextRequest) {
  return withAuth(async ({ session }) => {
    const { data, error } = await parseJson(req, createSchema);
    if (error || !data) return jsonError("Invalid input", 400);

    const notif = await prisma.notification.create({
      data: {
        tenantId: session.tenantId,
        type: data.type,
        channel: data.channel,
        payload: data.payload,
        targetClientId: data.targetClientId,
        scheduleId: data.scheduleId,
        templateId: data.templateId,
      },
    });

    // Hook for actual dispatch (email/SMS/push/webhook) to be wired later.

    return NextResponse.json({ ok: true, notification: notif });
  });
}

