type TenantSource = "subdomain" | "header";

export type TenantResolution = {
  slug?: string;
  source?: TenantSource;
};

const TENANT_HEADER = "x-astraveda-tenant";
const BASE_DOMAIN = "astraveda.in";

const stripPort = (host: string | null) => (host ?? "").split(":")[0].toLowerCase();

/**
 * Resolve tenant slug from host (preferred) with header fallback.
 * Subdomain approach keeps prod URLs clean while allowing explicit
 * header use for dev/mobile calls.
 */
export function resolveTenant(
  host: string | null,
  headers?: Record<string, string | string[] | undefined>,
  baseDomain: string = BASE_DOMAIN
): TenantResolution {
  const cleanHost = stripPort(host);

  const headerValue = headers?.[TENANT_HEADER];
  const headerSlug = Array.isArray(headerValue) ? headerValue[0] : headerValue;

  // If host matches subdomain pattern: <slug>.<baseDomain>
  if (cleanHost && cleanHost !== baseDomain) {
    const suffix = `.${baseDomain}`;
    if (cleanHost.endsWith(suffix)) {
      const candidate = cleanHost.slice(0, cleanHost.length - suffix.length);
      // ignore known app/api hosts that are not tenants
      if (!["app", "api", "www"].includes(candidate)) {
        return { slug: candidate, source: "subdomain" };
      }
    }
  }

  if (headerSlug) {
    return { slug: headerSlug.toLowerCase(), source: "header" };
  }

  return {};
}

/**
 * Guard utility to enforce presence of tenant slug.
 */
export function requireTenantSlug(resolution: TenantResolution): string {
  if (!resolution.slug) {
    throw new Error("Tenant slug not resolved; ensure subdomain or x-astraveda-tenant header is set.");
  }
  return resolution.slug;
}

