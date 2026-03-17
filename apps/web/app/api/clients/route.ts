import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { withAuth, parseJson, jsonError } from "@/lib/api";

const createSchema = z.object({
  name: z.string().min(2),
  email: z.string().email().optional(),
  phone: z.string().min(6).max(20).optional(),
  status: z.enum(["ACTIVE", "PAUSED", "DELINQUENT", "ARCHIVED"]).optional(),
  healthNotes: z.string().optional(),
  preferredContact: z.string().optional(),
});

export async function GET() {
  return withAuth(async ({ session }) => {
    const clients = await prisma.client.findMany({
      where: { tenantId: session.tenantId },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ ok: true, clients });
  });
}

export async function POST(req: NextRequest) {
  return withAuth(async ({ session }) => {
    const { data, error } = await parseJson(req, createSchema);
    if (error || !data) return jsonError("Invalid input", 400);

    const client = await prisma.client.create({
      data: {
        tenantId: session.tenantId,
        ...data,
      },
    });
    return NextResponse.json({ ok: true, client });
  });
}

