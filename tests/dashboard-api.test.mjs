import assert from "node:assert/strict";
import { test } from "node:test";

const dashboardApi = await import("../lib/reputation/platform-api.ts");

test("loads reputation data only after resolving a Worker session", async () => {
  assert.equal(typeof dashboardApi?.loadReputationDashboard, "function");

  const previousOrigin = process.env.NEXT_PUBLIC_PLATFORM_API_URL;
  const previousFetch = globalThis.fetch;
  process.env.NEXT_PUBLIC_PLATFORM_API_URL = "https://api.beemo.com";
  const requests = [];
  globalThis.fetch = async (input, options) => {
    requests.push({ url: String(input), credentials: options.credentials });
    if (requests.length === 1) {
      return Response.json({ user: { name: "Ana", email: "ana@example.com" } });
    }
    return Response.json({
      businesses: [],
      reviews: [],
      summary: {
        total: 0,
        average: null,
        pending: 0,
        approved: 0,
        rejected: 0,
        distribution: { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 },
      },
    });
  };

  try {
    const result = await dashboardApi.loadReputationDashboard();
    assert.equal(result.userName, "Ana");
    assert.deepEqual(result.data.businesses, []);
    assert.deepEqual(requests, [
      { url: "https://api.beemo.com/v1/auth/session", credentials: "include" },
      { url: "https://api.beemo.com/v1/reputation", credentials: "include" },
    ]);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousOrigin === undefined) delete process.env.NEXT_PUBLIC_PLATFORM_API_URL;
    else process.env.NEXT_PUBLIC_PLATFORM_API_URL = previousOrigin;
  }
});

test("requires authentication when the Worker session is expired", async () => {
  assert.equal(typeof dashboardApi?.loadReputationDashboard, "function");

  const previousOrigin = process.env.NEXT_PUBLIC_PLATFORM_API_URL;
  const previousFetch = globalThis.fetch;
  process.env.NEXT_PUBLIC_PLATFORM_API_URL = "https://api.beemo.com";
  globalThis.fetch = async () => Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await assert.rejects(
      dashboardApi.loadReputationDashboard(),
      (error) => error.name === "AuthenticationRequiredError",
    );
  } finally {
    globalThis.fetch = previousFetch;
    if (previousOrigin === undefined) delete process.env.NEXT_PUBLIC_PLATFORM_API_URL;
    else process.env.NEXT_PUBLIC_PLATFORM_API_URL = previousOrigin;
  }
});
