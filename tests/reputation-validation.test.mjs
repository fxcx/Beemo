import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { businessSettingsSchema, googleReviewUrlSchema } from "../lib/reputation/validation.ts";

test("Google review links allow Google Maps URLs and reject unrelated hosts", () => {
  assert.equal(googleReviewUrlSchema.safeParse("https://maps.app.goo.gl/example").success, true);
  assert.equal(googleReviewUrlSchema.safeParse("https://reviews.example.com/business").success, false);
  assert.equal(googleReviewUrlSchema.safeParse("javascript:alert(1)").success, false);
});

test("a public review page requires a Google review link", () => {
  const result = businessSettingsSchema.safeParse({
    name: "Negocio de prueba",
    slug: "negocio-prueba",
    description: "",
    logoUrl: null,
    googleReviewUrl: null,
    publicEnabled: true,
    showApprovedReviews: false,
  });
  assert.equal(result.success, false);
});

test("the unavailable reputation dashboard keeps home navigation and a retry path", async () => {
  const dashboard = await readFile(new URL("../components/reputation/dashboard.tsx", import.meta.url), "utf8");

  assert.match(dashboard, /href="\/"/);
  assert.match(dashboard, /Reintentar/);
  assert.match(dashboard, /window\.location\.reload\(\)/);
});
