import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, ArrowRight, Sparkles } from "lucide-react";

interface PricingTier {
  name: string;
  price: string;
  description: string;
  features: string[];
  highlighted?: boolean;
  buttonText: string;
  buttonVariant: "primary" | "secondary" | "outline";
}

const tiers: PricingTier[] = [
  {
    name: "Free",
    price: "$0",
    description: "Start your adventure",
    features: [
      "3 campaigns per month",
      "Basic AI DM",
      "Character creation",
      "Community support",
    ],
    buttonText: "Play Free",
    buttonVariant: "outline",
  },
  {
    name: "Hero",
    price: "$9",
    description: "For dedicated adventurers",
    features: [
      "Unlimited campaigns",
      "Advanced AI features",
      "AI image generation",
      "Priority support",
      "Custom worlds",
      "Export campaigns",
    ],
    highlighted: true,
    buttonText: "Start Adventure",
    buttonVariant: "primary",
  },
  {
    name: "Legend",
    price: "$19",
    description: "For serious world-builders",
    features: [
      "Everything in Hero",
      "Multiplayer campaigns",
      "Custom rulesets",
      "API access",
      "Early access features",
      "Dedicated support",
    ],
    buttonText: "Go Legend",
    buttonVariant: "secondary",
  },
];

export interface PricingTeaserProps extends React.HTMLAttributes<HTMLElement> {}

const PricingTeaser = React.forwardRef<HTMLElement, PricingTeaserProps>(
  ({ className, ...props }, ref) => {
    return (
      <section
        ref={ref}
        className={cn("py-24 bg-surface relative overflow-hidden", className)}
        {...props}
      >
        {/* Background effects */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute left-0 top-1/3 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute right-0 bottom-1/3 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Section header */}
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Choose your path
            </h2>
            <p className="mt-4 text-lg text-foreground-muted">
              Start for free, upgrade when you&apos;re ready for more
              adventures. No hidden fees.
            </p>
          </div>

          {/* Pricing cards */}
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto items-start">
            {tiers.map((tier, index) => (
              <Card
                key={index}
                variant={tier.highlighted ? "elevated" : "default"}
                padding="none"
                className={cn(
                  "relative flex flex-col card-hover-lift",
                  tier.highlighted
                    ? "md:-mt-4 md:mb-4 ring-2 ring-primary glow-md"
                    : "",
                )}
              >
                {/* Popular badge */}
                {tier.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                    <Badge
                      variant="primary"
                      size="sm"
                      className="animate-scale-pulse"
                    >
                      <Sparkles className="h-3 w-3 mr-1" />
                      Most Popular
                    </Badge>
                  </div>
                )}

                {/* Gradient border for highlighted */}
                {tier.highlighted && (
                  <div className="absolute inset-0 rounded-xl overflow-hidden -z-0">
                    <div className="absolute inset-0 bg-gradient-to-b from-primary/20 to-accent/20 opacity-50" />
                  </div>
                )}

                <div className="p-6 lg:p-8 relative z-10">
                  {/* Tier header */}
                  <h3 className="text-lg font-semibold text-foreground">
                    {tier.name}
                  </h3>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-foreground">
                      {tier.price}
                    </span>
                    {tier.price !== "Custom" && (
                      <span className="text-foreground-muted">/month</span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-foreground-muted">
                    {tier.description}
                  </p>

                  {/* Features */}
                  <ul className="mt-6 space-y-3">
                    {tier.features.map((feature, featureIndex) => (
                      <li
                        key={featureIndex}
                        className="flex items-center gap-3"
                      >
                        <Check
                          className={cn(
                            "h-5 w-5 shrink-0",
                            tier.highlighted ? "text-primary" : "text-primary",
                          )}
                          aria-hidden="true"
                        />
                        <span className="text-sm text-foreground">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* CTA */}
                  <div className="mt-8">
                    {tier.buttonVariant === "primary" ? (
                      <Button className="w-full btn-glow" size="lg">
                        {tier.buttonText}
                      </Button>
                    ) : tier.buttonVariant === "secondary" ? (
                      <Button variant="secondary" className="w-full" size="lg">
                        {tier.buttonText}
                      </Button>
                    ) : (
                      <Button variant="outline" className="w-full" size="lg">
                        {tier.buttonText}
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Link to full pricing */}
          <div className="mt-12 text-center">
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary-hover transition-colors group"
            >
              View full pricing comparison
              <ArrowRight
                className="h-4 w-4 group-hover:translate-x-1 transition-transform"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>
    );
  },
);

PricingTeaser.displayName = "PricingTeaser";

export { PricingTeaser };
