import { NextRequest, NextResponse } from "next/server";
import { resolveTenant } from "./src/lib/tenant";

/**
 * Middleware: resolves tenant from subdomain (preferred) or header and
 * injects a normalized header that API routes can rely on. Extend with
 * auth/session checks as needed.
 */
export function middleware(req: NextRequest) {
  const { slug, source } = resolveTenant(req.headers.get("host"), Object.fromEntries(req.headers));

  if (!slug) {
    return NextResponse.json({ error: "Tenant not resolved" }, { status: 400 });
  }

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-astraveda-tenant", slug);
  requestHeaders.set("x-astraveda-tenant-source", source ?? "unknown");

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ["/api/:path*"],
};

