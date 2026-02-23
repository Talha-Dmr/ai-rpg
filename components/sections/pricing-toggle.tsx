"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export type BillingPeriod = "monthly" | "annual";

export interface PricingToggleProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onChange"
> {
  value: BillingPeriod;
  onChange: (value: BillingPeriod) => void;
  annualDiscount?: string;
}

const PricingToggle = React.forwardRef<HTMLDivElement, PricingToggleProps>(
  ({ className, value, onChange, annualDiscount = "20%", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn("flex items-center justify-center gap-4", className)}
        {...props}
      >
        <button
          type="button"
          onClick={() => onChange("monthly")}
          className={cn(
            "text-sm font-medium transition-colors",
            value === "monthly"
              ? "text-foreground"
              : "text-foreground-muted hover:text-foreground",
          )}
        >
          Monthly
        </button>

        <button
          type="button"
          onClick={() => onChange("annual")}
          className={cn(
            "relative text-sm font-medium transition-colors",
            value === "annual"
              ? "text-foreground"
              : "text-foreground-muted hover:text-foreground",
          )}
        >
          Annual
          {annualDiscount && (
            <span className="ml-2 inline-flex items-center rounded-full bg-success-muted px-2 py-0.5 text-xs font-medium text-success">
              Save {annualDiscount}
            </span>
          )}
        </button>
      </div>
    );
  },
);

PricingToggle.displayName = "PricingToggle";

export { PricingToggle };
