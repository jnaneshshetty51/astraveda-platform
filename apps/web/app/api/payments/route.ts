import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { withAuth, parseJson, jsonError } from "@/lib/api";

const createSchema = z.object({
  clientId: z.string().cuid(),
  planId: z.string().cuid().optional(),
  amount: z.number().positive(),
  currency: z.string().default("INR"),
  method: z.enum(["CASH", "CARD", "UPI", "BANK", "OTHER"]),
  notes: z.string().optional(),
});

export async function GET() {
  return withAuth(async ({ session }) => {
    const payments = await prisma.payment.findMany({
      where: { tenantId: session.tenantId },
      orderBy: { collectedAt: "desc" },
      take: 200,
    });
    return NextResponse.json({ ok: true, payments });
  });
}

export async function POST(req: NextRequest) {
  return withAuth(async ({ session }) => {
    const { data, error } = await parseJson(req, createSchema);
    if (error || !data) return jsonError("Invalid input", 400);

    const payment = await prisma.payment.create({
      data: {
        tenantId: session.tenantId,
        clientId: data.clientId,
        planId: data.planId,
        amount: data.amount,
        currency: data.currency ?? "INR",
        method: data.method,
        collectedByMembershipId: session.membershipId,
        notes: data.notes,
      },
    });

    await prisma.auditLog.create({
      data: {
        tenantId: session.tenantId,
        actorMembershipId: session.membershipId,
        action: "payment.record",
        entity: "payment",
        entityId: payment.id,
        metadata: { amount: data.amount, method: data.method },
      },
    });

    return NextResponse.json({ ok: true, payment });
  });
}

