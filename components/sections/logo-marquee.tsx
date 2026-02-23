import * as React from "react";
import { cn } from "@/lib/cn";

// Placeholder logos - in production, replace with actual company logos
const logos = [
  { name: "Acme Corp", width: 100 },
  { name: "Globex", width: 90 },
  { name: "Initech", width: 95 },
  { name: "Umbrella", width: 85 },
  { name: "Massive Dynamic", width: 120 },
  { name: "Stark Industries", width: 110 },
];

export interface LogoMarqueeProps extends React.HTMLAttributes<HTMLElement> {}

const LogoMarquee = React.forwardRef<HTMLElement, LogoMarqueeProps>(
  ({ className, ...props }, ref) => {
    return (
      <section
        ref={ref}
        className={cn(
          "py-12 bg-surface border-y border-border-muted",
          className,
        )}
        {...props}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm font-medium text-foreground-muted mb-8">
            Trusted by innovative teams worldwide
          </p>
          <div className="relative overflow-hidden">
            {/* Gradient masks */}
            <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-surface to-transparent z-10" />
            <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-surface to-transparent z-10" />

            {/* Marquee container */}
            <div className="flex animate-marquee">
              {/* First set of logos */}
              <div className="flex items-center gap-16 px-8">
                {logos.map((logo, index) => (
                  <div
                    key={`first-${index}`}
                    className="flex items-center justify-center h-8 text-foreground-subtle font-semibold tracking-wider"
                    style={{ minWidth: logo.width }}
                    aria-label={logo.name}
                  >
                    {logo.name}
                  </div>
                ))}
              </div>
              {/* Duplicate set for seamless loop */}
              <div className="flex items-center gap-16 px-8">
                {logos.map((logo, index) => (
                  <div
                    key={`second-${index}`}
                    className="flex items-center justify-center h-8 text-foreground-subtle font-semibold tracking-wider"
                    style={{ minWidth: logo.width }}
                    aria-label={logo.name}
                  >
                    {logo.name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  },
);

LogoMarquee.displayName = "LogoMarquee";

export { LogoMarquee };
