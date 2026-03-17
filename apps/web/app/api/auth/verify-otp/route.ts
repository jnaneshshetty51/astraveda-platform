import { Role, UserStatus } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, signSession } from "@/lib/auth";
import { ensureTenantSlug, resolveTenantSlugFromRequest, verifyOtpToken } from "@/lib/otp";

const bodySchema = z.object({
  email: z.string().email().optional(),
  phone: z
    .string()
    .regex(/^[0-9+\-\s]{8,16}$/, "Invalid phone")
    .optional(),
  code: z.string().length(6, "Code must be 6 digits"),
});

async function findOrCreateUser(email?: string, phone?: string) {
  const user = await prisma.user.findFirst({
    where: {
      OR: [
        email ? { email } : undefined,
        phone ? { phone } : undefined,
      ].filter(Boolean) as any,
    },
  });

  if (user) return user;

  const nameFallback = email?.split("@")[0] ?? phone ?? "User";
  return prisma.user.create({
    data: {
      email,
      phone,
      name: nameFallback,
      status: UserStatus.INVITED,
    },
  });
}

async function resolveMembership(userId: string, tenantId: string) {
  const existing = await prisma.membership.findFirst({ where: { userId, tenantId } });
  if (existing) return existing;

  const total = await prisma.membership.count({ where: { tenantId } });
  if (total === 0) {
    return prisma.membership.create({
      data: {
        userId,
        tenantId,
        role: Role.OWNER,
        isPrimary: true,
        acceptedAt: new Date(),
      },
    });
  }

  throw new Error("No membership for this user in the tenant");
}

export async function POST(req: NextRequest) {
  const data = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(data);

  if (!parsed.success || (!parsed.data.email && !parsed.data.phone)) {
    return NextResponse.json({ error: "Provide a valid email or phone and code" }, { status: 400 });
  }

  const tenantSlug = resolveTenantSlugFromRequest(req);
  try {
    ensureTenantSlug(tenantSlug);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }

  const otpResult = await verifyOtpToken({
    tenantSlug: tenantSlug!,
    email: parsed.data.email,
    phone: parsed.data.phone,
    code: parsed.data.code,
  });

  if (!otpResult.ok) {
    const status = otpResult.reason === "locked" ? 429 : 400;
    return NextResponse.json({ error: "Invalid or expired code", reason: otpResult.reason }, { status });
  }

  const tenant = otpResult.tenant;

  const user = await findOrCreateUser(parsed.data.email, parsed.data.phone);

  const membership = await resolveMembership(user.id, tenant.id).catch((err) => {
    return { error: err as Error };
  });

  if ("error" in membership) {
    return NextResponse.json({ error: membership.error.message }, { status: 403 });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { status: UserStatus.ACTIVE, lastLoginAt: new Date() },
  });

  const sessionToken = await signSession({
    sub: user.id,
    tenantId: tenant.id,
    tenantSlug: tenant.slug,
    membershipId: membership.id,
    role: membership.role,
    name: user.name,
    email: user.email,
    phone: user.phone,
  });

  const res = NextResponse.json({
    ok: true,
    user: { id: user.id, name: user.name, email: user.email, phone: user.phone },
    membership: { id: membership.id, role: membership.role },
    tenant: { id: tenant.id, slug: tenant.slug, name: tenant.name },
  });

  res.cookies.set({
    name: SESSION_COOKIE,
    value: sessionToken,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  return res;
}

