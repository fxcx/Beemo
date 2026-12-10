"use client";

import { AboutSection } from "@/components/sections/about-section";
import { Footer } from "@/components/sections/footer";
import { Header } from "@/components/sections/header";
import { Hero } from "@/components/sections/hero";
import { Clients } from "@/components/sections/clients";
import { Process } from "@/components/sections/process";
import { QuoteForm } from "@/components/sections/quote-form";
import { ReviewsCarousel } from "@/components/sections/reviews-carousel";
import { Services } from "@/components/sections/services";
import { Soluciones } from "@/components/sections/soluciones";
import { WhatsAppButton } from "@/components/sections/whatsapp-button";
import type { ReputationReview } from "@/lib/reputation/types";

export function LandingPage({
  initialProjectType = "",
  initialReviews = [],
}: {
  initialProjectType?: string;
  initialReviews?: ReputationReview[];
}) {
  return (
    <div className="overflow-x-clip bg-surface text-ink">
      <Header />
      <main>
        <Hero />
        <Clients />
        <Services />
        <AboutSection />
        <Process />
        <Soluciones />
        <ReviewsCarousel reviews={initialReviews} />
        <QuoteForm initialProjectType={initialProjectType} />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}