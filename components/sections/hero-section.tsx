import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { ArrowRight, Play, Sparkles } from "lucide-react";

export interface HeroSectionProps extends React.HTMLAttributes<HTMLElement> {}

const HeroSection = React.forwardRef<HTMLElement, HeroSectionProps>(
  ({ className, ...props }, ref) => {
    return (
      <section
        ref={ref}
        className={cn(
          "relative overflow-hidden hero-gradient bg-noise pt-32 pb-16 sm:pt-40 sm:pb-24",
          className,
        )}
        {...props}
      >
        {/* Animated background elements */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          {/* Main glow orb */}
          <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[600px] h-[600px] animate-glow-pulse">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/40 to-accent/40 rounded-full blur-3xl" />
          </div>

          {/* Floating orbs */}
          <div className="absolute left-[10%] top-[20%] w-64 h-64 animate-float opacity-60">
            <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl" />
          </div>
          <div className="absolute right-[15%] top-[30%] w-48 h-48 animate-float-reverse opacity-50">
            <div className="absolute inset-0 bg-accent/20 rounded-full blur-3xl" />
          </div>
          <div className="absolute left-[20%] bottom-[20%] w-32 h-32 animate-float-slow opacity-40">
            <div className="absolute inset-0 bg-primary/15 rounded-full blur-2xl" />
          </div>
          <div className="absolute right-[25%] bottom-[30%] w-40 h-40 animate-float-horizontal opacity-40">
            <div className="absolute inset-0 bg-accent/15 rounded-full blur-2xl" />
          </div>

          {/* Grid overlay */}
          <div className="absolute inset-0 bg-grid opacity-30" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            {/* Left column - Text content */}
            <div className="text-center lg:text-left">
              {/* Badge */}
              <div className="mb-6 flex justify-center lg:justify-start">
                <span className="inline-flex items-center gap-2 rounded-full bg-primary-muted/80 backdrop-blur-sm px-4 py-1.5 text-sm font-medium text-primary ring-1 ring-inset ring-primary/30 animate-scale-pulse">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI-Powered TTRPG Platform
                </span>
              </div>

              {/* Main headline */}
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-foreground">
                Your{" "}
                <span className="gradient-text text-glow">
                  AI Dungeon Master
                </span>
              </h1>

              {/* Subtitle */}
              <p className="mt-6 text-lg sm:text-xl text-foreground-muted max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Play infinite adventures with AI as your Dungeon Master. Create
                characters, explore worlds, and experience tabletop RPGs like
                never before.
              </p>

              {/* CTA Buttons */}
              <div className="mt-10 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link href="/login">
                  <Button
                    size="lg"
                    icon={<ArrowRight className="h-4 w-4" />}
                    iconPosition="right"
                    className="btn-glow glow-md"
                  >
                    Play Now - It&apos;s Free
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="lg"
                  icon={<Play className="h-4 w-4" />}
                  className="backdrop-blur-sm"
                >
                  Watch Trailer
                </Button>
              </div>

              {/* Social Proof */}
              <div className="mt-12 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <div className="flex items-center -space-x-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className="h-10 w-10 rounded-full ring-2 ring-background overflow-hidden relative"
                      aria-hidden="true"
                    >
                      <Image
                        src={`https://images.unsplash.com/photo-${1500000000000 + i * 100000000}?w=100&h=100&fit=crop&crop=face`}
                        alt=""
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                  ))}
                  <div className="h-10 w-10 rounded-full bg-primary ring-2 ring-background flex items-center justify-center text-xs font-medium text-primary-foreground glow-sm">
                    +49k
                  </div>
                </div>
                <p className="text-sm text-foreground-muted">
                  <span className="font-semibold text-foreground">50,000+</span>{" "}
                  adventurers worldwide
                </p>
              </div>
            </div>

            {/* Right column - Hero Image */}
            <div className="relative lg:pl-8">
              {/* Glow effect behind image */}
              <div className="absolute inset-0 -z-10">
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-gradient-to-r from-primary/20 to-accent/20 rounded-3xl blur-3xl animate-glow-pulse" />
              </div>

              {/* Main hero image container */}
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden ring-1 ring-white/10 shadow-2xl">
                {/* Fantasy RPG themed image */}
                <Image
                  src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&h=600&fit=crop&q=80"
                  alt="Fantasy RPG adventure scene with dragon and warriors"
                  fill
                  className="object-cover"
                  priority
                  unoptimized
                />

                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

                {/* Floating UI elements on image */}
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="glass rounded-xl p-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-lg bg-primary/20 flex items-center justify-center">
                        <Sparkles className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="text-white text-sm font-medium">
                          AI is narrating...
                        </p>
                        <p className="text-white/70 text-xs">
                          &quot;The dragon swoops down from the sky...&quot;
                        </p>
                      </div>
                      <div className="h-8 w-16 rounded-md bg-primary animate-pulse" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating decorative elements */}
              <div className="absolute -top-4 -right-4 h-24 w-24 rounded-xl bg-gradient-to-br from-primary to-accent opacity-80 blur-sm animate-float" />
              <div className="absolute -bottom-4 -left-4 h-16 w-16 rounded-full bg-accent/50 blur-sm animate-float-reverse" />

              {/* Dice icon floating */}
              <div className="absolute top-1/4 -right-8 animate-float-slow">
                <div className="h-12 w-12 rounded-lg bg-surface/80 backdrop-blur-sm shadow-lg flex items-center justify-center ring-1 ring-white/10">
                  <span className="text-xl">🎲</span>
                </div>
              </div>

              {/* Character icon floating */}
              <div className="absolute bottom-1/4 -left-8 animate-float">
                <div className="h-12 w-12 rounded-lg bg-surface/80 backdrop-blur-sm shadow-lg flex items-center justify-center ring-1 ring-white/10">
                  <span className="text-xl">⚔️</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom gradient fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none" />
      </section>
    );
  },
);

HeroSection.displayName = "HeroSection";

export { HeroSection };
