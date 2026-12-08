import { z } from "zod";

const slugSchema = z.string().trim().min(2).max(63).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const credentialsSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(128),
});

export const publicReviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(10).max(2000),
  dedupeToken: z.string().uuid(),
  website: z.string().max(0),
});

export const moderateReviewSchema = z.object({
  moderationStatus: z.enum(["APPROVED", "REJECTED"]),
});

export const safeWebUrlSchema = z.string().trim().url().max(2048).refine((value) => {
  const url = new URL(value);
  return url.protocol === "https:" && !url.username && !url.password;
});

export const googleReviewUrlSchema = safeWebUrlSchema.refine((value) => {
  const host = new URL(value).hostname.toLowerCase();
  return host === "g.page"
    || host === "maps.app.goo.gl"
    || host === "google.com"
    || host.endsWith(".google.com")
    || host === "google.com.ar"
    || host.endsWith(".google.com.ar");
});

export const businessSettingsSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: slugSchema,
  description: z.string().trim().max(500),
  logoUrl: safeWebUrlSchema.nullable(),
  googleReviewUrl: googleReviewUrlSchema.nullable(),
  publicEnabled: z.boolean(),
  showApprovedReviews: z.boolean(),
}).superRefine((settings, context) => {
  if (settings.publicEnabled && !settings.googleReviewUrl) {
    context.addIssue({
      code: "custom",
      path: ["googleReviewUrl"],
      message: "A Google review link is required for public review pages.",
    });
  }
});

export function isValidSlug(value: string): boolean {
  return slugSchema.safeParse(value).success;
}

export function getClientIp(headers: Headers): string | null {
  const forwardedIp = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwardedIp || headers.get("x-real-ip")?.trim() || null;
}
