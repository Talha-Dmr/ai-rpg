import * as React from "react";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

export interface PricingFeature {
  text: string;
  included: boolean;
}

export interface PricingCardProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "title"
> {
  name: string;
  price: string;
  period?: string;
  description: string;
  features: (string | PricingFeature)[];
  highlighted?: boolean;
  buttonText: string;
  buttonVariant?: "primary" | "secondary" | "outline";
  badge?: string;
}

const PricingCard = React.forwardRef<HTMLDivElement, PricingCardProps>(
  (
    {
      className,
      name,
      price,
      period = "/month",
      description,
      features,
      highlighted = false,
      buttonText,
      buttonVariant = "primary",
      badge,
      ...props
    },
    ref,
  ) => {
    // Convert string features to Feature objects
    const normalizedFeatures: PricingFeature[] = features.map((feature) =>
      typeof feature === "string" ? { text: feature, included: true } : feature,
    );

    return (
      <Card
        ref={ref}
        variant={highlighted ? "elevated" : "default"}
        padding="none"
        className={cn(
          "relative flex flex-col",
          highlighted && "ring-2 ring-primary scale-105 z-10 bg-surface",
          className,
        )}
        {...props}
      >
        {/* Badge */}
        {badge && (
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <Badge variant="primary" size="sm">
              {badge}
            </Badge>
          </div>
        )}

        <div className="p-6 lg:p-8 flex-1 flex flex-col">
          {/* Header */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-foreground">{name}</h3>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-4xl font-bold text-foreground">
                {price}
              </span>
              {price !== "Custom" && (
                <span className="text-foreground-muted">{period}</span>
              )}
            </div>
            <p className="mt-2 text-sm text-foreground-muted">{description}</p>
          </div>

          {/* Features */}
          <ul className="space-y-3 flex-1">
            {normalizedFeatures.map((feature, index) => (
              <li
                key={index}
                className={cn(
                  "flex items-start gap-3",
                  !feature.included && "opacity-50",
                )}
              >
                <Check
                  className={cn(
                    "h-5 w-5 shrink-0 mt-0.5",
                    feature.included
                      ? "text-primary"
                      : "text-foreground-subtle",
                  )}
                  aria-hidden="true"
                />
                <span className="text-sm text-foreground">{feature.text}</span>
              </li>
            ))}
          </ul>

          {/* CTA */}
          <div className="mt-8">
            {buttonVariant === "primary" ? (
              <Button className="w-full" size="lg">
                {buttonText}
              </Button>
            ) : buttonVariant === "secondary" ? (
              <Button variant="secondary" className="w-full" size="lg">
                {buttonText}
              </Button>
            ) : (
              <Button variant="outline" className="w-full" size="lg">
                {buttonText}
              </Button>
            )}
          </div>
        </div>
      </Card>
    );
  },
);

PricingCard.displayName = "PricingCard";

export { PricingCard };
