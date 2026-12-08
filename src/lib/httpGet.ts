export async function httpGet<T = any>(
  url: string,
  options?: {
    params?: Record<string, any>;
    headers?: Record<string, string>;
    timeout?: number;
  }
): Promise<{ data: T; status: number }> {
  const target = new URL(
    url,
    typeof window !== "undefined" ? window.location.origin : "https://tasprocompany.in"
  );
  if (options?.params) {
    Object.entries(options.params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") {
        target.searchParams.set(k, String(v));
      }
    });
  }

  const controller =
    typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer =
    controller && options?.timeout
      ? setTimeout(() => controller.abort(), options.timeout)
      : null;

  try {
    const res = await fetch(target.toString(), {
      method: "GET",
      headers: { Accept: "application/json", ...options?.headers },
      signal: controller?.signal,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const err: any = new Error(`HTTP ${res.status}`);
      err.response = { status: res.status, data };
      throw err;
    }
    return { data, status: res.status };
  } finally {
    if (timer) clearTimeout(timer);
  }
}
