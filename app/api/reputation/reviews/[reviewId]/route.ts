import { auth } from "@/auth";
import { deleteReview, updateReview } from "@/lib/reputation/data";
import { ReputationConfigurationError } from "@/lib/reputation/postgrest";
import { moderateReviewSchema } from "@/lib/reputation/validation";

type RouteContext = { params: Promise<{ reviewId: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Authentication required." }, { status: 401 });

  const { reviewId } = await params;
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = moderateReviewSchema.safeParse(payload);
  if (!parsed.success) return Response.json({ error: "Invalid moderation status." }, { status: 400 });

  try {
    await updateReview(session.user.id, reviewId, parsed.data.moderationStatus);
    return Response.json({ updated: true });
  } catch (error) {
    if (error instanceof ReputationConfigurationError) {
      const status = error.message === "Review not found." ? 404 : 403;
      return Response.json({ error: status === 404 ? "Review not found." : "You cannot moderate this review." }, { status });
    }
    console.error("Could not moderate review.", error);
    return Response.json({ error: "Could not update this review." }, { status: 503 });
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Authentication required." }, { status: 401 });

  const { reviewId } = await params;
  try {
    await deleteReview(session.user.id, reviewId);
    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof ReputationConfigurationError) {
      const status = error.message === "Review not found." ? 404 : 403;
      return Response.json({ error: status === 404 ? "Review not found." : "You cannot delete this review." }, { status });
    }
    console.error("Could not delete review.", error);
    return Response.json({ error: "Could not delete this review." }, { status: 503 });
  }
}
