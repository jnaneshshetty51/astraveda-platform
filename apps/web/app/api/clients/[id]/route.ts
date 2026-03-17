import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { withAuth, parseJson, jsonError } from "@/lib/api";

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().min(6).max(20).optional(),
  status: z.enum(["ACTIVE", "PAUSED", "DELINQUENT", "ARCHIVED"]).optional(),
  healthNotes: z.string().optional(),
  preferredContact: z.string().optional(),
});

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  return withAuth(async ({ session }) => {
    const client = await prisma.client.findFirst({
      where: { id: params.id, tenantId: session.tenantId },
    });
    if (!client) return jsonError("Not found", 404);
    return NextResponse.json({ ok: true, client });
  });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  return withAuth(async ({ session }) => {
    const { data, error } = await parseJson(req, updateSchema);
    if (error || !data) return jsonError("Invalid input", 400);

    const client = await prisma.client.update({
      where: { id: params.id },
      data: {
        ...data,
      },
    }).catch(() => null);

    if (!client || client.tenantId !== session.tenantId) {
      return jsonError("Not found", 404);
    }

    return NextResponse.json({ ok: true, client });
  });
}

