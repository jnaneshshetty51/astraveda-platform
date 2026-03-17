import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createOtpToken, ensureTenantSlug, generateOtpCode, resolveTenantSlugFromRequest } from "@/lib/otp";

const bodySchema = z.object({
  email: z.string().email().optional(),
  phone: z
    .string()
    .regex(/^[0-9+\-\s]{8,16}$/, "Invalid phone")
    .optional(),
});

export async function POST(req: NextRequest) {
  const data = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(data);

  if (!parsed.success || (!parsed.data.email && !parsed.data.phone)) {
    return NextResponse.json({ error: "Provide a valid email or phone" }, { status: 400 });
  }

  const tenantSlug = resolveTenantSlugFromRequest(req);
  try {
    ensureTenantSlug(tenantSlug);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }

  const code = generateOtpCode();

  try {
    await createOtpToken({
      tenantSlug: tenantSlug!,
      email: parsed.data.email,
      phone: parsed.data.phone,
      code,
    });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }

  if (process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.log(`OTP for ${parsed.data.email ?? parsed.data.phone} (tenant ${tenantSlug}): ${code}`);
  }

  return NextResponse.json({
    ok: true,
    channel: parsed.data.email ? "email" : "phone",
    devCode: process.env.NODE_ENV !== "production" ? code : undefined,
  });
}

