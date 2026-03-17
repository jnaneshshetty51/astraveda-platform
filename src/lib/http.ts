type ApiInit = RequestInit & { json?: any };

export async function api<T = any>(path: string, init: ApiInit = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  const res = await fetch(path, {
    ...rest,
    credentials: "include",
    headers: {
      "Content-Type": json ? "application/json" : (headers as any)?.["Content-Type"],
      ...headers,
    },
    body: json ? JSON.stringify(json) : init.body,
  });

  if (!res.ok) {
    let errMsg = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      errMsg = body.error ?? errMsg;
    } catch {
      /* ignore */
    }
    throw new Error(errMsg);
  }

  return res.json() as Promise<T>;
}

