import type { Metadata } from "next";
import { LandingPage } from "@/components/landing-page";
import { getHomepageReviews } from "@/lib/reputation/public-api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home({ searchParams }: { searchParams: Promise<{ projectType?: string | string[] }> }) {
  const [{ projectType }, initialReviews] = await Promise.all([
    searchParams,
    getHomepageReviews(),
  ]);
  return (
    <LandingPage
      initialProjectType={typeof projectType === "string" ? projectType : ""}
      initialReviews={initialReviews}
    />
  );
}