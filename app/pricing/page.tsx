"use client";

import * as React from "react";
import { PricingCard } from "@/components/ui/pricing-card";
import {
  PricingToggle,
  BillingPeriod,
} from "@/components/sections/pricing-toggle";
import { FAQSection } from "@/components/sections/faq-section";

interface Tier {
  name: string;
  monthlyPrice: string;
  annualPrice: string;
  description: string;
  features: string[];
  highlighted?: boolean;
  buttonText: string;
  buttonVariant: "primary" | "secondary" | "outline";
  badge?: string;
}

const tiers: Tier[] = [
  {
    name: "Free",
    monthlyPrice: "$0",
    annualPrice: "$0",
    description: "Perfect for getting started and exploring",
    features: [
      "3 stories per month",
      "Basic AI generation",
      "Community support",
      "Export to PDF",
      "1 collaborator",
    ],
    buttonText: "Get Started Free",
    buttonVariant: "outline",
  },
  {
    name: "Pro",
    monthlyPrice: "$29",
    annualPrice: "$23",
    description: "For serious storytellers and creators",
    features: [
      "Unlimited stories",
      "Advanced AI features",
      "Priority email support",
      "Export to PDF, EPUB, HTML",
      "Custom branding",
      "API access",
      "10 collaborators",
      "Advanced analytics",
    ],
    highlighted: true,
    buttonText: "Start Free Trial",
    buttonVariant: "primary",
    badge: "Most Popular",
  },
  {
    name: "Enterprise",
    monthlyPrice: "Custom",
    annualPrice: "Custom",
    description: "For large teams and organizations",
    features: [
      "Everything in Pro",
      "Custom AI model training",
      "SSO & SAML authentication",
      "Dedicated account manager",
      "SLA guarantee (99.9% uptime)",
      "Custom integrations",
      "Unlimited collaborators",
      "On-premise deployment option",
    ],
    buttonText: "Contact Sales",
    buttonVariant: "secondary",
  },
];

export default function PricingPage() {
  const [billingPeriod, setBillingPeriod] =
    React.useState<BillingPeriod>("monthly");

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="pt-32 pb-16 sm:pt-40 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground">
              Simple, transparent pricing
            </h1>
            <p className="mt-4 text-lg text-foreground-muted">
              Start for free, upgrade when you need. No hidden fees, cancel
              anytime.
            </p>

            {/* Billing toggle */}
            <div className="mt-8">
              <PricingToggle
                value={billingPeriod}
                onChange={setBillingPeriod}
                annualDiscount="20%"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Pricing cards */}
      <section className="pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {tiers.map((tier, index) => (
              <PricingCard
                key={index}
                name={tier.name}
                price={
                  billingPeriod === "monthly"
                    ? tier.monthlyPrice
                    : tier.annualPrice
                }
                period={
                  billingPeriod === "monthly"
                    ? "/month"
                    : "/month billed annually"
                }
                description={tier.description}
                features={tier.features}
                highlighted={tier.highlighted}
                buttonText={tier.buttonText}
                buttonVariant={tier.buttonVariant}
                badge={tier.badge}
              />
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <FAQSection
        title="Pricing FAQ"
        subtitle="Everything you need to know about our pricing"
      />
    </div>
  );
}
