"use client";

import { HeroSection } from "@/components/sections/hero-section";
import { LogoMarquee } from "@/components/sections/logo-marquee";
import { FeaturesGrid } from "@/components/sections/features-grid";
import { WorldShowcase } from "@/components/sections/world-showcase";
import { UseCasesSection } from "@/components/sections/use-cases-section";
import { TestimonialsSection } from "@/components/sections/testimonials-section";
import { PricingTeaser } from "@/components/sections/pricing-teaser";
import { FAQSection } from "@/components/sections/faq-section";
import { FinalCTA } from "@/components/sections/final-cta";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <LogoMarquee />
      <FeaturesGrid />
      <WorldShowcase />
      <UseCasesSection />
      <TestimonialsSection />
      <PricingTeaser />
      <FAQSection />
      <FinalCTA />
    </>
  );
}
