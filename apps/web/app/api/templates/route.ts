import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { withAuth, parseJson, jsonError } from "@/lib/api";

const createSchema = z.object({
  name: z.string().min(2),
  type: z.enum(["PAYMENT_DUE", "CLASS_REMINDER", "ABSENCE_FOLLOWUP", "BROADCAST"]),
  channel: z.enum(["INAPP", "EMAIL", "PUSH", "WEBHOOK", "WHATSAPP_HOOK"]),
  subject: z.string().optional(),
  body: z.string(),
});

export async function GET() {
  return withAuth(async ({ session }) => {
    const templates = await prisma.notificationTemplate.findMany({
      where: { tenantId: session.tenantId },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ ok: true, templates });
  }, { roles: ["OWNER", "MANAGER"] });
}

export async function POST(req: NextRequest) {
  return withAuth(async ({ session }) => {
    const { data, error } = await parseJson(req, createSchema);
    if (error || !data) return jsonError("Invalid input", 400);

    const tmpl = await prisma.notificationTemplate.create({
      data: {
        tenantId: session.tenantId,
        name: data.name,
        type: data.type,
        channel: data.channel,
        subject: data.subject,
        body: data.body,
      },
    });

    return NextResponse.json({ ok: true, template: tmpl });
  }, { roles: ["OWNER", "MANAGER"] });
}

