import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchPlatformApi, platformApiUrl } from "../lib/reputation/platform-api.ts";

test("builds Worker endpoints from the configured public API origin", () => {
  const previous = process.env.NEXT_PUBLIC_PLATFORM_API_URL;
  process.env.NEXT_PUBLIC_PLATFORM_API_URL = "https://api.beemo.com/";

  try {
    assert.equal(platformApiUrl("/v1/auth/session"), "https://api.beemo.com/v1/auth/session");
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_PLATFORM_API_URL;
    else process.env.NEXT_PUBLIC_PLATFORM_API_URL = previous;
  }
});

test("does not silently fall back when the Worker API origin is missing", () => {
  const previous = process.env.NEXT_PUBLIC_PLATFORM_API_URL;
  delete process.env.NEXT_PUBLIC_PLATFORM_API_URL;

  try {
    assert.throws(() => platformApiUrl("/v1/reputation"), /NEXT_PUBLIC_PLATFORM_API_URL/);
  } finally {
    if (previous !== undefined) process.env.NEXT_PUBLIC_PLATFORM_API_URL = previous;
  }
});

test("browser API requests include credentials and are not cached", async () => {
  const previousOrigin = process.env.NEXT_PUBLIC_PLATFORM_API_URL;
  const previousFetch = globalThis.fetch;
  process.env.NEXT_PUBLIC_PLATFORM_API_URL = "https://api.beemo.com";
  let requestOptions;
  globalThis.fetch = async (_input, options) => {
    requestOptions = options;
    return new Response(null, { status: 204 });
  };

  try {
    await fetchPlatformApi("/v1/auth/session");
    assert.equal(requestOptions.credentials, "include");
    assert.equal(requestOptions.cache, "no-store");
  } finally {
    globalThis.fetch = previousFetch;
    if (previousOrigin === undefined) delete process.env.NEXT_PUBLIC_PLATFORM_API_URL;
    else process.env.NEXT_PUBLIC_PLATFORM_API_URL = previousOrigin;
  }
});
