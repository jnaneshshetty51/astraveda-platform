import crypto from "crypto";
import { prisma } from "./db";
import { requireTenantSlug, resolveTenant } from "./tenant";

const OTP_TTL_MINUTES = 10;
const OTP_MAX_ATTEMPTS = 5;

export function generateOtpCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function hashCode(code: string, identifier: string): string {
  return crypto.createHash("sha256").update(`${code}:${identifier}`).digest("hex");
}

export async function createOtpToken(input: {
  tenantSlug: string;
  email?: string;
  phone?: string;
  code: string;
}) {
  const { tenantSlug, email, phone, code } = input;
  const identifier = email ?? phone ?? "";
  const codeHash = hashCode(code, identifier);

  const tenant = await prisma.tenant.findUnique({ where: { slug: tenantSlug, isActive: true } });
  if (!tenant) {
    throw new Error("Tenant not found or inactive");
  }

  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

  await prisma.otpToken.create({
    data: {
      tenantId: tenant.id,
      email,
      phone,
      codeHash,
      expiresAt,
    },
  });
}

export async function verifyOtpToken(input: {
  tenantSlug: string;
  email?: string;
  phone?: string;
  code: string;
}) {
  const { tenantSlug, email, phone, code } = input;
  const identifier = email ?? phone ?? "";
  const codeHash = hashCode(code, identifier);

  const tenant = await prisma.tenant.findUnique({ where: { slug: tenantSlug, isActive: true } });
  if (!tenant) {
    throw new Error("Tenant not found or inactive");
  }

  const otp = await prisma.otpToken.findFirst({
    where: {
      tenantId: tenant.id,
      email,
      phone,
      consumedAt: null,
      expiresAt: { gt: new Date() },
      attempts: { lt: OTP_MAX_ATTEMPTS },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!otp) {
    return { ok: false as const, reason: "invalid_or_expired" };
  }

  const isMatch = otp.codeHash === codeHash;

  await prisma.otpToken.update({
    where: { id: otp.id },
    data: {
      attempts: isMatch ? otp.attempts : otp.attempts + 1,
      lastAttemptAt: new Date(),
      consumedAt: isMatch ? new Date() : null,
    },
  });

  if (!isMatch) {
    return { ok: false as const, reason: otp.attempts + 1 >= OTP_MAX_ATTEMPTS ? "locked" : "invalid" };
  }

  return { ok: true as const, tenant };
}

export function resolveTenantSlugFromRequest(req: Request): string | undefined {
  const tenantHeader = req.headers.get("x-astraveda-tenant");
  if (tenantHeader) return tenantHeader.toLowerCase();
  const { slug } = resolveTenant(req.headers.get("host"), Object.fromEntries(req.headers as Headers));
  return slug;
}

export function ensureTenantSlug(slug?: string) {
  return requireTenantSlug({ slug });
}

