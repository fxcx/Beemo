import { test } from "node:test";
import assert from "node:assert/strict";
import { businessSettingsSchema, getClientIp, googleReviewUrlSchema } from "../lib/reputation/validation.ts";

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

test("client IP resolution never groups unknown visitors under one shared address", () => {
  assert.equal(getClientIp(new Headers()), null);
  assert.equal(getClientIp(new Headers({ "x-forwarded-for": "203.0.113.8, 10.0.0.1" })), "203.0.113.8");
  assert.equal(getClientIp(new Headers({ "x-real-ip": "203.0.113.9" })), "203.0.113.9");
});
