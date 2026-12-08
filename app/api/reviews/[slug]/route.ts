import { createHmac } from "node:crypto";
import { getPublicBusiness } from "@/lib/reputation/data";
import { postgrest, PostgrestRequestError, ReputationConfigurationError } from "@/lib/reputation/postgrest";
import { getClientIp, publicReviewSchema } from "@/lib/reputation/validation";

type RouteContext = { params: Promise<{ slug: string }> };

export async function POST(request: Request, { params }: RouteContext) {
  const { slug } = await params;
  const secret = process.env.REPUTATION_RATE_LIMIT_SECRET;
  if (!secret) return Response.json({ error: "Review collection is not configured." }, { status: 503 });

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = publicReviewSchema.safeParse(payload);
  if (!parsed.success) return Response.json({ error: "Check the rating and comment, then try again." }, { status: 400 });

  try {
    const business = await getPublicBusiness(slug);
    if (!business) return Response.json({ error: "This review page is unavailable." }, { status: 404 });

    const clientIp = getClientIp(request.headers);
    if (!clientIp) return Response.json({ error: "Review collection is not configured." }, { status: 503 });
    const fingerprint = createHmac("sha256", secret).update(clientIp).digest("hex");
    const allowed = await postgrest<boolean>("rpc/reputation_allow_submission", {
      service: true,
      method: "POST",
      body: { p_fingerprint: fingerprint, p_limit: 10, p_window_seconds: 3600 },
    });
    if (!allowed) return Response.json({ error: "Too many submissions. Please try again later." }, { status: 429 });

    await postgrest("reputation_reviews", {
      service: true,
      method: "POST",
      body: {
        business_id: business.id,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        dedupe_token: parsed.data.dedupeToken,
        moderation_status: "PENDING",
      },
      prefer: "return=minimal",
    });

    return Response.json({ submitted: true, googleReviewUrl: business.google_review_url }, { status: 201 });
  } catch (error) {
    if (error instanceof PostgrestRequestError && error.status === 409) {
      return Response.json({ error: "This review was already received." }, { status: 409 });
    }
    if (!(error instanceof ReputationConfigurationError)) console.error("Could not save public review.", error);
    return Response.json({ error: "We could not receive your review right now. Please try again later." }, { status: 503 });
  }
}
