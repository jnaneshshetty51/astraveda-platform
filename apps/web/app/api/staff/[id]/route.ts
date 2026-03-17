import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { withAuth, jsonError } from "@/lib/api";

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  return withAuth(async ({ session }) => {
    const membership = await prisma.membership.findUnique({ where: { id: params.id } });
    if (!membership || membership.tenantId !== session.tenantId) return jsonError("Not found", 404);
    await prisma.membership.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  }, { roles: ["OWNER"] });
}

