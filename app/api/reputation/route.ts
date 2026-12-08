import { auth } from "@/auth";
import { getDashboardData } from "@/lib/reputation/data";
import { isPostgrestConfigured, ReputationConfigurationError } from "@/lib/reputation/postgrest";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Authentication required." }, { status: 401 });
  if (!isPostgrestConfigured()) return Response.json({ error: "Reputation storage is not configured." }, { status: 503 });

  try {
    return Response.json(await getDashboardData(session.user.id), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    if (!(error instanceof ReputationConfigurationError)) console.error("Could not load reputation dashboard.", error);
    return Response.json({ error: "Could not load reputation data." }, { status: 503 });
  }
}
