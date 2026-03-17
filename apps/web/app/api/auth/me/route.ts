import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await requireAuth();

    const user = await prisma.user.findUnique({ where: { id: session.sub } });
    const membership = await prisma.membership.findUnique({ where: { id: session.membershipId } });
    const tenant = await prisma.tenant.findUnique({ where: { id: session.tenantId } });

    return NextResponse.json({
      ok: true,
      session: {
        userId: session.sub,
        tenantId: session.tenantId,
        tenantSlug: session.tenantSlug,
        role: session.role,
        membershipId: session.membershipId,
      },
      user,
      membership,
      tenant,
    });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 401 });
  }
}

