import { fetchPlatformApi, platformApiJson } from "@/lib/reputation/platform-api";
import type { ReputationBusiness, ReputationReview } from "@/lib/reputation/types";

export type PublicReviewPageData = {
  business: ReputationBusiness;
  reviews: ReputationReview[];
};

export class PlatformApiRequestError extends Error {
  constructor(readonly status: number) {
    super(`Platform API request failed with status ${status}.`);
    this.name = "PlatformApiRequestError";
  }
}

export async function getPublicReviewPage(slug: string): Promise<PublicReviewPageData | null> {
  const response = await fetchPlatformApi(`/v1/public/businesses/${encodeURIComponent(slug)}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new PlatformApiRequestError(response.status);
  return platformApiJson<PublicReviewPageData>(response);
}
