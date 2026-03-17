import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { withAuth, parseJson, jsonError } from "@/lib/api";

const createSchema = z.object({
  clientId: z.string().cuid(),
  planType: z.enum(["MONTHLY", "WEEKLY", "SESSION", "CUSTOM"]),
  startDate: z.string(),
  endDate: z.string().optional(),
  sessionsTotal: z.number().int().positive().optional(),
  amountDue: z.number().positive(),
  currency: z.string().optional(),
  notes: z.string().optional(),
});

const updateSchema = z.object({
  planId: z.string().cuid(),
  status: z.enum(["ACTIVE", "PAUSED", "COMPLETED", "CANCELLED", "OVERDUE"]).optional(),
  endDate: z.string().optional(),
});

export async function GET(req: NextRequest) {
  return withAuth(async ({ session }) => {
    const clientId = req.nextUrl.searchParams.get("clientId") ?? undefined;
    const plans = await prisma.clientPlan.findMany({
      where: { tenantId: session.tenantId, clientId },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ ok: true, plans });
  });
}

export async function POST(req: NextRequest) {
  return withAuth(async ({ session }) => {
    const { data, error } = await parseJson(req, createSchema);
    if (error || !data) return jsonError("Invalid input", 400);

    const client = await prisma.client.findFirst({
      where: { id: data.clientId, tenantId: session.tenantId },
      select: { id: true },
    });
    if (!client) return jsonError("Client not found", 404);

    const plan = await prisma.clientPlan.create({
      data: {
        tenantId: session.tenantId,
        clientId: data.clientId,
        planType: data.planType,
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
        sessionsTotal: data.sessionsTotal,
        amountDue: data.amountDue,
        currency: data.currency ?? "INR",
        notes: data.notes,
      },
    });

    return NextResponse.json({ ok: true, plan });
  });
}

export async function PUT(req: NextRequest) {
  return withAuth(async ({ session }) => {
    const { data, error } = await parseJson(req, updateSchema);
    if (error || !data) return jsonError("Invalid input", 400);

    const plan = await prisma.clientPlan.findUnique({ where: { id: data.planId } });
    if (!plan || plan.tenantId !== session.tenantId) return jsonError("Not found", 404);

    const updated = await prisma.clientPlan.update({
      where: { id: data.planId },
      data: {
        status: data.status ?? plan.status,
        endDate: data.endDate ? new Date(data.endDate) : plan.endDate,
      },
    });

    return NextResponse.json({ ok: true, plan: updated });
  });
}

