export type ModerationStatus = "PENDING" | "APPROVED" | "REJECTED";
export type BusinessRole = "BUSINESS_ADMIN" | "BUSINESS_VIEWER";

export type ReputationBusiness = {
  id: string;
  slug: string;
  name: string;
  logo_url: string | null;
  description: string;
  google_review_url: string | null;
  public_enabled: boolean;
  show_approved_reviews: boolean;
  role?: BusinessRole;
};

export type ReputationReview = {
  id: string;
  business_id: string;
  rating: number;
  comment: string;
  moderation_status: ModerationStatus;
  submitted_at: string;
  moderated_at: string | null;
  moderated_by: string | null;
};

export type ReputationSummary = {
  total: number;
  average: number | null;
  pending: number;
  approved: number;
  rejected: number;
  distribution: Record<"1" | "2" | "3" | "4" | "5", number>;
};

export type DashboardData = {
  businesses: ReputationBusiness[];
  reviews: ReputationReview[];
  summary: ReputationSummary;
};
