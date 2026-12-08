import "server-only";
import { createHmac } from "node:crypto";

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  query?: Record<string, string>;
  body?: unknown;
  userId?: string;
  service?: boolean;
  prefer?: string;
};

export class ReputationConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ReputationConfigurationError";
  }
}

export class PostgrestRequestError extends Error {
  constructor(readonly status: number) {
    super(`PostgREST request failed with status ${status}`);
    this.name = "PostgrestRequestError";
  }
}

export function isPostgrestConfigured(): boolean {
  return Boolean(process.env.POSTGREST_URL && process.env.POSTGREST_JWT_SECRET);
}

function createToken(role: "beemo_service" | "beemo_authenticated", userId?: string): string {
  const secret = process.env.POSTGREST_JWT_SECRET;
  if (!secret) throw new ReputationConfigurationError("POSTGREST_JWT_SECRET is not configured.");

  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({
    role,
    iat: now,
    exp: now + 60,
    ...(userId ? { sub: userId } : {}),
  })).toString("base64url");
  const unsigned = `${header}.${payload}`;
  const signature = createHmac("sha256", secret).update(unsigned).digest("base64url");
  return `${unsigned}.${signature}`;
}

export async function postgrest<T>(
  resource: string,
  options: RequestOptions = {},
): Promise<T> {
  const baseUrl = process.env.POSTGREST_URL;
  if (!baseUrl) throw new ReputationConfigurationError("POSTGREST_URL is not configured.");

  const url = new URL(resource.replace(/^\/+/, ""), `${baseUrl.replace(/\/+$/, "")}/`);
  for (const [key, value] of Object.entries(options.query ?? {})) {
    url.searchParams.set(key, value);
  }

  const role = options.service ? "beemo_service" : "beemo_authenticated";
  const token = createToken(role, options.userId);
  const headers = new Headers({
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  });
  if (options.body !== undefined) headers.set("Content-Type", "application/json");
  if (options.prefer) headers.set("Prefer", options.prefer);

  const response = await fetch(url, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
  });

  if (!response.ok) throw new PostgrestRequestError(response.status);
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
