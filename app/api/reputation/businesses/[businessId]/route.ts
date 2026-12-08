import { auth } from "@/auth";
import { updateBusinessSettings } from "@/lib/reputation/data";
import { ReputationConfigurationError } from "@/lib/reputation/postgrest";
import { businessSettingsSchema } from "@/lib/reputation/validation";

type RouteContext = { params: Promise<{ businessId: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Authentication required." }, { status: 401 });

  const { businessId } = await params;
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = businessSettingsSchema.safeParse(payload);
  if (!parsed.success) return Response.json({ error: "Check the business settings and try again." }, { status: 400 });

  try {
    await updateBusinessSettings(session.user.id, businessId, parsed.data);
    return Response.json({ updated: true });
  } catch (error) {
    if (error instanceof ReputationConfigurationError) {
      return Response.json({ error: "You cannot update this business." }, { status: 403 });
    }
    console.error("Could not update business reputation settings.", error);
    return Response.json({ error: "Could not update business settings." }, { status: 503 });
  }
}
