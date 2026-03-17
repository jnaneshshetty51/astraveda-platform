const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";
const TENANT = process.env.EXPO_PUBLIC_TENANT;

type ApiInit = RequestInit & { json?: any };

export async function api<T = any>(path: string, init: ApiInit = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  const url = path.startsWith("http") ? path : `${API_BASE}${path}`;

  const res = await fetch(url, {
    ...rest,
    credentials: "include",
    headers: {
      "Content-Type": json ? "application/json" : headers?.["Content-Type"] ?? headers,
      ...(TENANT ? { "x-astraveda-tenant": TENANT } : {}),
      ...headers,
    },
    body: json ? JSON.stringify(json) : init.body,
  });

  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      msg = body.error ?? msg;
    } catch {
      /* ignore */
    }
    throw new Error(msg);
  }

  return res.json();
}

