import type { DashboardData, ReputationBusiness, ReputationReview } from "./types";

type SessionResponse = { user: { name: string | null; email: string } };
type ApiErrorResponse = { error?: string };

export type PublicReviewPageData = {
  business: ReputationBusiness;
  reviews: ReputationReview[];
};

const defaultHomepageReviewsSlug = "demo-beemo";

export class PlatformApiRequestError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Platform API request failed with status ${status}.`);
    this.name = "PlatformApiRequestError";
    this.status = status;
  }
}

export function platformApiUrl(path: string): string {
  const configuredOrigin = process.env.NEXT_PUBLIC_PLATFORM_API_URL?.trim();
  if (!configuredOrigin) {
    throw new Error("NEXT_PUBLIC_PLATFORM_API_URL is not configured.");
  }

  const origin = new URL(configuredOrigin);
  if (origin.protocol !== "https:" && origin.hostname !== "localhost" && origin.hostname !== "127.0.0.1") {
    throw new Error("NEXT_PUBLIC_PLATFORM_API_URL must use HTTPS outside local development.");
  }
  if (origin.username || origin.password || origin.pathname !== "/" || origin.search || origin.hash) {
    throw new Error("NEXT_PUBLIC_PLATFORM_API_URL must be an origin without credentials or a path.");
  }

  return new URL(path, origin).toString();
}

export function isPlatformApiConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_PLATFORM_API_URL?.trim());
}

export function fetchPlatformApi(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");

  return fetch(platformApiUrl(path), {
    ...init,
    headers,
    cache: "no-store",
    credentials: "include",
  });
}

export async function platformApiJson<T>(response: Response): Promise<T> {
  try {
    return await response.json() as T;
  } catch {
    throw new Error("The platform API returned an invalid response.");
  }
}

export class AuthenticationRequiredError extends Error {
  constructor() {
    super("A valid platform API session is required.");
    this.name = "AuthenticationRequiredError";
  }
}

export async function loadReputationDashboard(): Promise<{ data: DashboardData; userName: string }> {
  const sessionResponse = await fetchPlatformApi("/v1/auth/session");
  if (sessionResponse.status === 401) throw new AuthenticationRequiredError();
  const sessionResult = await platformApiJson<SessionResponse | ApiErrorResponse>(sessionResponse);
  if (!sessionResponse.ok || !("user" in sessionResult)) {
    throw new Error(platformApiErrorMessage(sessionResult, "No pudimos validar tu sesión."));
  }

  const response = await fetchPlatformApi("/v1/reputation");
  if (response.status === 401) throw new AuthenticationRequiredError();
  const result = await platformApiJson<DashboardData | ApiErrorResponse>(response);
  if (!response.ok || !("businesses" in result)) {
    throw new Error(platformApiErrorMessage(result, "No pudimos actualizar el panel."));
  }

  return {
    data: result,
    userName: sessionResult.user.name ?? sessionResult.user.email ?? "Usuario",
  };
}

export function getHomepageReviewsSlug(): string {
  return process.env.NEXT_PUBLIC_BEEMO_REVIEWS_SLUG?.trim() || defaultHomepageReviewsSlug;
}

export async function getPublicReviewPage(slug: string): Promise<PublicReviewPageData | null> {
  const response = await fetchPlatformApi(`/v1/public/businesses/${encodeURIComponent(slug)}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new PlatformApiRequestError(response.status);
  return platformApiJson<PublicReviewPageData>(response);
}

export async function getHomepageReviews(slug = getHomepageReviewsSlug()): Promise<ReputationReview[]> {
  if (!slug || !isPlatformApiConfigured()) return [];
  try {
    const page = await getPublicReviewPage(slug);
    if (!page || !page.business.show_approved_reviews) return [];
    return page.reviews;
  } catch (error) {
    console.warn("Could not load homepage reviews.", error);
    return [];
  }
}

function platformApiErrorMessage(value: unknown, fallback: string): string {
  if (typeof value !== "object" || value === null || !("error" in value) || typeof value.error !== "string") {
    return fallback;
  }
  return value.error;
}
