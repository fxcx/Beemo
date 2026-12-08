import "server-only";
import { auth } from "@/auth";
import { postgrest, ReputationConfigurationError } from "@/lib/reputation/postgrest";
import { googleReviewUrlSchema, safeWebUrlSchema } from "@/lib/reputation/validation";
import type {
  BusinessRole,
  DashboardData,
  ReputationBusiness,
  ReputationReview,
  ReputationSummary,
} from "@/lib/reputation/types";

type Membership = { business_id: string; role: BusinessRole };
type UserRecord = { id: string; email: string; full_name: string; password_hash: string; is_active: boolean };

const emptySummary: ReputationSummary = {
  total: 0,
  average: null,
  pending: 0,
  approved: 0,
  rejected: 0,
  distribution: { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 },
};

export async function findUserForLogin(email: string): Promise<UserRecord | null> {
  const users = await postgrest<UserRecord[]>("reputation_users", {
    service: true,
    query: {
      select: "id,email,full_name,password_hash,is_active",
      email: `eq.${email}`,
      is_active: "eq.true",
      limit: "1",
    },
  });
  return users[0] ?? null;
}

export async function getMemberships(userId: string): Promise<Membership[]> {
  return postgrest<Membership[]>("reputation_business_members", {
    userId,
    query: {
      select: "business_id,role",
      user_id: `eq.${userId}`,
    },
  });
}

export async function getBusinessesForUser(userId: string): Promise<ReputationBusiness[]> {
  const memberships = await getMemberships(userId);
  if (!memberships.length) return [];

  const businessIds = memberships.map(({ business_id }) => business_id);
  const businesses = await postgrest<ReputationBusiness[]>("reputation_businesses", {
    userId,
    query: {
      select: "id,slug,name,logo_url,description,google_review_url,public_enabled,show_approved_reviews",
      id: `in.(${businessIds.join(",")})`,
      order: "name.asc",
    },
  });
  const roles = new Map(memberships.map(({ business_id, role }) => [business_id, role]));
  return businesses.map((business) => ({ ...business, role: roles.get(business.id) }));
}

export async function getPublicBusiness(slug: string): Promise<ReputationBusiness | null> {
  const businesses = await postgrest<ReputationBusiness[]>("reputation_businesses", {
    service: true,
    query: {
      select: "id,slug,name,logo_url,description,google_review_url,public_enabled,show_approved_reviews",
      slug: `eq.${slug}`,
      public_enabled: "eq.true",
      limit: "1",
    },
  });
  const business = businesses[0];
  if (!business) return null;
  if (business.logo_url && !safeWebUrlSchema.safeParse(business.logo_url).success) {
    throw new ReputationConfigurationError("The business logo URL is invalid.");
  }
  if (!business.google_review_url || !googleReviewUrlSchema.safeParse(business.google_review_url).success) {
    throw new ReputationConfigurationError("The Google review URL is missing or invalid.");
  }
  return business;
}

export async function getApprovedReviews(businessId: string): Promise<ReputationReview[]> {
  return postgrest<ReputationReview[]>("reputation_reviews", {
    service: true,
    query: {
      select: "id,business_id,rating,comment,moderation_status,submitted_at,moderated_at,moderated_by",
      business_id: `eq.${businessId}`,
      moderation_status: "eq.APPROVED",
      order: "submitted_at.desc",
      limit: "20",
    },
  });
}

export async function getDashboardData(userId: string): Promise<DashboardData> {
  const businesses = await getBusinessesForUser(userId);
  const businessIds = businesses.map(({ id }) => id);
  if (!businessIds.length) return { businesses, reviews: [], summary: emptySummary };

  const [reviews, summary] = await Promise.all([
    postgrest<ReputationReview[]>("reputation_reviews", {
      userId,
      query: {
        select: "id,business_id,rating,comment,moderation_status,submitted_at,moderated_at,moderated_by",
        business_id: `in.(${businessIds.join(",")})`,
        order: "submitted_at.desc",
        limit: "200",
      },
    }),
    postgrest<ReputationSummary>("rpc/reputation_summary", {
      userId,
      method: "POST",
      body: { p_business_ids: businessIds },
    }),
  ]);
  return { businesses, reviews, summary };
}

export async function getCurrentUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}

export async function updateReview(
  userId: string,
  reviewId: string,
  moderationStatus: "APPROVED" | "REJECTED",
): Promise<void> {
  const reviews = await postgrest<ReputationReview[]>("reputation_reviews", {
    userId,
    query: {
      select: "id,business_id",
      id: `eq.${reviewId}`,
      limit: "1",
    },
  });
  const review = reviews[0];
  if (!review) throw new ReputationConfigurationError("Review not found.");

  const memberships = await getMemberships(userId);
  const membership = memberships.find(({ business_id }) => business_id === review.business_id);
  if (!membership || membership.role !== "BUSINESS_ADMIN") {
    throw new ReputationConfigurationError("Not authorized to moderate this review.");
  }

  await postgrest("reputation_reviews", {
    userId,
    method: "PATCH",
    query: { id: `eq.${reviewId}`, business_id: `eq.${review.business_id}` },
    body: { moderation_status: moderationStatus, moderated_at: new Date().toISOString(), moderated_by: userId },
    prefer: "return=minimal",
  });
}

export async function deleteReview(userId: string, reviewId: string): Promise<void> {
  const reviews = await postgrest<ReputationReview[]>("reputation_reviews", {
    userId,
    query: {
      select: "id,business_id",
      id: `eq.${reviewId}`,
      limit: "1",
    },
  });
  const review = reviews[0];
  if (!review) throw new ReputationConfigurationError("Review not found.");

  const memberships = await getMemberships(userId);
  const membership = memberships.find(({ business_id }) => business_id === review.business_id);
  if (!membership || membership.role !== "BUSINESS_ADMIN") {
    throw new ReputationConfigurationError("Not authorized to delete this review.");
  }

  await postgrest("reputation_reviews", {
    userId,
    method: "DELETE",
    query: { id: `eq.${reviewId}`, business_id: `eq.${review.business_id}` },
    prefer: "return=minimal",
  });
}

export async function updateBusinessSettings(
  userId: string,
  businessId: string,
  settings: {
    name: string;
    slug: string;
    description: string;
    logoUrl: string | null;
    googleReviewUrl: string | null;
    publicEnabled: boolean;
    showApprovedReviews: boolean;
  },
): Promise<void> {
  const memberships = await getMemberships(userId);
  const membership = memberships.find(({ business_id }) => business_id === businessId);
  if (!membership || membership.role !== "BUSINESS_ADMIN") {
    throw new ReputationConfigurationError("Not authorized to update this business.");
  }

  await postgrest("reputation_businesses", {
    userId,
    method: "PATCH",
    query: { id: `eq.${businessId}` },
    body: {
      name: settings.name,
      slug: settings.slug,
      description: settings.description,
      logo_url: settings.logoUrl,
      google_review_url: settings.googleReviewUrl,
      public_enabled: settings.publicEnabled,
      show_approved_reviews: settings.showApprovedReviews,
      updated_at: new Date().toISOString(),
    },
    prefer: "return=minimal",
  });
}
