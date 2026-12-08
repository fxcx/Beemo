import { Footer } from "@/components/sections/footer";
import { Header } from "@/components/sections/header";
import { AdditionalServices, PricingProcess } from "@/components/pricing/pricing-process";
import { PricingFaq, PricingFinalCta, PriceTransparency } from "@/components/pricing/pricing-details";
import { PricingHero, PrimaryOffer } from "@/components/pricing/pricing-offer";

export function PricingPage() {
  return (
    <>
      <Header homePrefix="/" />
      <main>
        <PricingHero />
        <PrimaryOffer />
        <PricingProcess />
        <AdditionalServices />
        <PriceTransparency />
        <PricingFaq />
        <PricingFinalCta />
      </main>
      <Footer homePrefix="/" />
    </>
  );
}
