import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { withAuth, parseJson, jsonError } from "@/lib/api";

const sendSchema = z.object({
  templateId: z.string().cuid(),
  targetClientId: z.string().cuid().optional(),
  scheduleId: z.string().cuid().optional(),
  payload: z.record(z.any()).optional(),
});

export async function POST(req: NextRequest) {
  return withAuth(async ({ session }) => {
    const { data, error } = await parseJson(req, sendSchema);
    if (error || !data) return jsonError("Invalid input", 400);

    const tmpl = await prisma.notificationTemplate.findFirst({
      where: { id: data.templateId, tenantId: session.tenantId },
    });
    if (!tmpl) return jsonError("Template not found", 404);

    const notif = await prisma.notification.create({
      data: {
        tenantId: session.tenantId,
        type: tmpl.type,
        channel: tmpl.channel,
        payload: data.payload ?? { subject: tmpl.subject, body: tmpl.body },
        templateId: tmpl.id,
        targetClientId: data.targetClientId,
        scheduleId: data.scheduleId,
      },
    });

    return NextResponse.json({ ok: true, notification: notif });
  }, { roles: ["OWNER", "MANAGER"] });
}

