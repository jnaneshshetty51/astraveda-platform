import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { withAuth, parseJson, jsonError } from "@/lib/api";

const createSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  defaultCapacity: z.number().int().positive().max(200).optional(),
});

export async function GET() {
  return withAuth(async ({ session }) => {
    const types = await prisma.classType.findMany({
      where: { tenantId: session.tenantId },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ ok: true, types });
  });
}

export async function POST(req: NextRequest) {
  return withAuth(async ({ session }) => {
    const { data, error } = await parseJson(req, createSchema);
    if (error || !data) return jsonError("Invalid input", 400);

    const type = await prisma.classType.create({
      data: {
        tenantId: session.tenantId,
        name: data.name,
        description: data.description,
        defaultCapacity: data.defaultCapacity ?? 20,
      },
    });
    return NextResponse.json({ ok: true, type });
  });
}

