import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { withAuth, jsonError } from "@/lib/api";

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  return withAuth(async ({ session }) => {
    const tmpl = await prisma.notificationTemplate.findUnique({ where: { id: params.id } });
    if (!tmpl || tmpl.tenantId !== session.tenantId) return jsonError("Not found", 404);
    await prisma.notificationTemplate.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  }, { roles: ["OWNER", "MANAGER"] });
}

