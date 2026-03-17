import { SignJWT, jwtVerify } from "jose";
import { cookies, headers } from "next/headers";
import type { NextRequest } from "next/server";
import type { Role } from "@prisma/client";

export const SESSION_COOKIE = "astraveda_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type SessionPayload = {
  sub: string; // userId
  tenantId: string;
  tenantSlug: string;
  membershipId: string;
  role: Role;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
};

type SessionVerified = SessionPayload & {
  iat?: number;
  exp?: number;
};

const encoder = new TextEncoder();

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set");
  }
  return secret;
}

export async function signSession(payload: SessionPayload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(encoder.encode(getJwtSecret()));
}

export async function verifySessionToken(token: string): Promise<SessionVerified | null> {
  try {
    const { payload } = await jwtVerify(token, encoder.encode(getJwtSecret()));
    return payload as SessionVerified;
  } catch (_err) {
    return null;
  }
}

function getCookieValue(req?: NextRequest) {
  if (req) {
    return req.cookies.get(SESSION_COOKIE)?.value ?? null;
  }
  return cookies().get(SESSION_COOKIE)?.value ?? null;
}

export async function getSession(req?: NextRequest): Promise<SessionVerified | null> {
  const token = getCookieValue(req);
  if (!token) return null;
  return verifySessionToken(token);
}

export function setSessionCookie(res: Response, token: string) {
  const cookie = cookies();
  cookie.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return res;
}

export function clearSessionCookie(res: Response) {
  const cookie = cookies();
  cookie.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}

export async function requireAuth(options?: { roles?: Role[] }) {
  const sess = await getSession();
  if (!sess) {
    throw new Error("Unauthorized");
  }

  const tenantHeader = headers().get("x-astraveda-tenant");
  if (!tenantHeader || tenantHeader.toLowerCase() !== sess.tenantSlug.toLowerCase()) {
    throw new Error("Tenant mismatch");
  }

  if (options?.roles && !options.roles.includes(sess.role)) {
    throw new Error("Forbidden");
  }

  return sess;
}

