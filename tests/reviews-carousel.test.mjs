import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { getHomepageReviews } from "../lib/reputation/platform-api.ts";

test("getHomepageReviews returns empty array when API URL is not configured", async () => {
  const previousUrl = process.env.NEXT_PUBLIC_PLATFORM_API_URL;
  delete process.env.NEXT_PUBLIC_PLATFORM_API_URL;
  try {
    const reviews = await getHomepageReviews("demo-beemo");
    assert.deepEqual(reviews, []);
  } finally {
    if (previousUrl !== undefined) process.env.NEXT_PUBLIC_PLATFORM_API_URL = previousUrl;
  }
});

test("getHomepageReviews returns approved reviews when show_approved_reviews is enabled", async () => {
  const previousUrl = process.env.NEXT_PUBLIC_PLATFORM_API_URL;
  const originalFetch = globalThis.fetch;
  process.env.NEXT_PUBLIC_PLATFORM_API_URL = "https://api.beemo.com.ar";
  const sampleReviews = [
    {
      id: "r1",
      business_id: "b1",
      rating: 5,
      comment: "Muy buena atención y resultados concretos.",
      moderation_status: "APPROVED",
      submitted_at: "2026-12-01T12:00:00.000Z",
      moderated_at: "2026-12-01T12:00:00.000Z",
      moderated_by: null,
    },
  ];
  globalThis.fetch = async () => Response.json({
    business: {
      id: "b1",
      slug: "demo-beemo",
      name: "Beemo Demo",
      logo_url: null,
      description: "",
      google_review_url: "https://maps.app.goo.gl/example",
      public_enabled: true,
      show_approved_reviews: true,
    },
    reviews: sampleReviews,
  });

  try {
    const reviews = await getHomepageReviews("demo-beemo");
    assert.deepEqual(reviews, sampleReviews);
  } finally {
    globalThis.fetch = originalFetch;
    if (previousUrl === undefined) {
      delete process.env.NEXT_PUBLIC_PLATFORM_API_URL;
    } else {
      process.env.NEXT_PUBLIC_PLATFORM_API_URL = previousUrl;
    }
  }
});

test("reviews carousel shows an empty-state message when there are no reviews", async () => {
  const carousel = await readFile(new URL("../components/sections/reviews-carousel.tsx", import.meta.url), "utf8");
  assert.match(carousel, /Todavía no hay reseñas para mostrar/);
  assert.match(carousel, /Reseña anterior/);
  assert.match(carousel, /Siguiente reseña/);
});
