import { getRuntimeApiBaseUrl } from "../config";

type Query = Record<string, string | number | boolean | null | undefined>;
type NextFetchOptions = {
  revalidate?: number | false;
  tags?: string[];
};

export interface RequestOptions extends Omit<RequestInit, "body"> {
  query?: Query;
  timeoutMs?: number;
  body?: unknown;
  next?: NextFetchOptions;
}

export class ApiError extends Error {
  status: number;
  data: unknown;
  constructor(status: number, data: unknown, message?: string) {
    super(message ?? "Request failed");
    this.status = status;
    this.data = data;
  }
}

async function buildUrl(path: string, query?: Query) {
  const apiBaseUrl = await getRuntimeApiBaseUrl();
  const normalizedBaseUrl = apiBaseUrl.endsWith("/") ? apiBaseUrl : `${apiBaseUrl}/`;
  const normalizedPath = path.replace(/^\/+/, "");
  const url = new URL(normalizedPath, normalizedBaseUrl);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null) continue;
      url.searchParams.append(key, String(value));
    }
  }
  return url.toString();
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { query, timeoutMs, body, headers, next, ...rest } = options;
  const url = await buildUrl(path, query);

  const controller = new AbortController();
  const timer = timeoutMs ? setTimeout(() => controller.abort(), timeoutMs) : undefined;

  function normalizeHeaders(h?: HeadersInit): Record<string, string> {
    if (!h) return {};
    if (h instanceof Headers) {
      const o: Record<string, string> = {};
      h.forEach((v, k) => {
        o[k] = v;
      });
      return o;
    }
    if (Array.isArray(h)) {
      const o: Record<string, string> = {};
      for (const [k, v] of h) o[k] = v;
      return o;
    }
    return { ...(h as Record<string, string>) };
  }

  const baseHeaders = normalizeHeaders(headers);

  const init: RequestInit = {
    ...rest,
    headers: {
      Accept: "application/json",
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...baseHeaders,
    },
    signal: controller.signal,
  };
  if (body !== undefined) {
    init.body = JSON.stringify(body);
  }

  let res: Response;
  try {
    res = await fetch(url, { ...init, ...(next ? { next } : {}) });
  } finally {
    if (timer) clearTimeout(timer);
  }

  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await res.json().catch(() => null) : await res.text().catch(() => null);

  if (!res.ok) {
    const message =
      typeof data === "string"
        ? data
        : data && typeof data === "object" && "message" in data && typeof data.message === "string"
          ? data.message
          : undefined;

    throw new ApiError(res.status, data, message);
  }

  return data as T;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...(options ?? {}), method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...(options ?? {}), method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...(options ?? {}), method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...(options ?? {}), method: "PATCH", body }),
  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...(options ?? {}), method: "DELETE" }),
};
