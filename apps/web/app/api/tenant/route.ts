import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { withAuth, parseJson, jsonError } from "@/lib/api";

const updateSchema = z.object({
    name: z.string().min(1, "Name is required"),
});

export async function GET() {
    return withAuth(async ({ session }) => {
        const tenant = await prisma.tenant.findUnique({
            where: { id: session.tenantId },
            select: { id: true, name: true, slug: true, plan: true },
        });

        if (!tenant) return jsonError("Tenant not found", 404);

        return NextResponse.json({ ok: true, tenant });
    }, { roles: ["OWNER", "MANAGER"] });
}

export async function PUT(req: NextRequest) {
    return withAuth(async ({ session }) => {
        const { data, error } = await parseJson(req, updateSchema);
        if (error || !data) return jsonError("Invalid input", 400);

        const tenant = await prisma.tenant.update({
            where: { id: session.tenantId },
            data: { name: data.name },
            select: { id: true, name: true, slug: true, plan: true },
        });

        return NextResponse.json({ ok: true, tenant });
    }, { roles: ["OWNER", "MANAGER"] });
}
