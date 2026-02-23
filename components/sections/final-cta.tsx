import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { ArrowRight, Dices } from "lucide-react";

export interface FinalCTAProps extends React.HTMLAttributes<HTMLElement> {}

const FinalCTA = React.forwardRef<HTMLElement, FinalCTAProps>(
  ({ className, ...props }, ref) => {
    return (
      <section
        ref={ref}
        className={cn("py-24 bg-surface relative overflow-hidden", className)}
        {...props}
      >
        {/* Background effects */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute right-0 top-1/4 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
        </div>

        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl animate-gradient px-6 py-16 sm:px-12 sm:py-20 glass gradient-border">
            {/* Animated background */}
            <div className="absolute inset-0 -z-0 bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_100%]" />

            {/* Overlay for better text readability */}
            <div className="absolute inset-0 -z-0 bg-black/40" />

            {/* Floating dice icon */}
            <div className="absolute top-8 right-8 opacity-20 animate-float-slow">
              <Dices className="w-16 h-16 text-white" />
            </div>
            <div className="absolute bottom-8 left-8 opacity-20 animate-float-reverse">
              <Dices className="w-12 h-12 text-white" />
            </div>

            {/* Background decoration */}
            <div className="absolute inset-0 -z-0 overflow-hidden">
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-glow-pulse" />
              <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-glow-pulse animate-delay-1000" />
            </div>

            {/* Content */}
            <div className="relative z-10 text-center">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Ready to roll?
              </h2>
              <p className="mt-4 text-lg text-white/90 max-w-2xl mx-auto">
                Join thousands of adventurers and start your epic journey today.
                Your next great adventure awaits.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/login">
                  <Button
                    size="lg"
                    className="bg-white text-primary hover:bg-white/90 glow-sm font-semibold"
                    icon={<ArrowRight className="h-4 w-4" />}
                    iconPosition="right"
                  >
                    Play Now - Free
                  </Button>
                </Link>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/30 text-white hover:bg-white/10 hover:text-white backdrop-blur-sm"
                >
                  View Pricing
                </Button>
              </div>
              <p className="mt-6 text-sm text-white/70">
                No credit card required • Start playing instantly
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  },
);

FinalCTA.displayName = "FinalCTA";

export { FinalCTA };
