import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { withAuth, jsonError } from "@/lib/api";

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  return withAuth(async ({ session }) => {
    const enrollment = await prisma.enrollment.findUnique({ where: { id: params.id } });
    if (!enrollment || enrollment.tenantId !== session.tenantId) {
      return jsonError("Not found", 404);
    }
    await prisma.enrollment.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  });
}

