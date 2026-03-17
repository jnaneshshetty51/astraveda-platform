import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ZodSchema } from "zod";
import { requireAuth } from "./auth";

export async function parseJson<T>(req: NextRequest, schema: ZodSchema<T>) {
  const data = await req.json().catch(() => null);
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors, data: null as T | null };
  }
  return { data: parsed.data, error: null };
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function withAuth<T>(
  handler: (ctx: { session: Awaited<ReturnType<typeof requireAuth>> }) => Promise<NextResponse>,
  options?: { roles?: NonNullable<Parameters<typeof requireAuth>[0]>["roles"] }
) {
  try {
    const session = await requireAuth({ roles: options?.roles });
    return await handler({ session });
  } catch (err) {
    const message = (err as Error).message;
    const status = message === "Unauthorized" ? 401 : message === "Forbidden" || message === "Tenant mismatch" ? 403 : 400;
    return jsonError(message, status);
  }
}

