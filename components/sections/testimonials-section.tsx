import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";

interface Testimonial {
  quote: string;
  author: string;
  role: string;
  company: string;
  avatar: string;
}

const testimonials: Testimonial[] = [
  {
    quote:
      "Fables has completely changed how I experience D&D. The AI DM is incredibly creative and adaptive. Every session feels fresh and exciting!",
    author: "Alex Martinez",
    role: "TTRPG Enthusiast",
    company: "5-year D&D Veteran",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face&q=80",
  },
  {
    quote:
      "As a forever DM, I finally get to be a player! The AI handles all the world-building and NPC interactions flawlessly. It's like having a professional DM on demand.",
    author: "Jordan Kim",
    role: "Dungeon Master",
    company: "Roll20 Creator",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face&q=80",
  },
  {
    quote:
      "The character creation alone is worth it. My bard has a rich backstory, unique personality quirks, and the AI remembers everything. 10/10 would recommend!",
    author: "Casey Thompson",
    role: "Content Creator",
    company: "Twitch Streamer",
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face&q=80",
  },
];

export interface TestimonialsSectionProps extends React.HTMLAttributes<HTMLElement> {}

const TestimonialsSection = React.forwardRef<
  HTMLElement,
  TestimonialsSectionProps
>(({ className, ...props }, ref) => {
  return (
    <section
      ref={ref}
      className={cn("py-24 bg-background relative overflow-hidden", className)}
      {...props}
    >
      {/* Background effects */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-1/4 top-0 w-72 h-72 bg-accent/5 rounded-full blur-3xl" />
        <div className="absolute right-1/4 bottom-0 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Join the adventure
          </h2>
          <p className="mt-4 text-lg text-foreground-muted">
            Thousands of players are already experiencing the future of tabletop
            RPGs.
          </p>
        </div>

        {/* Testimonials grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <Card
              key={index}
              variant="default"
              padding="lg"
              className="flex flex-col glass card-hover-lift"
            >
              {/* Quote */}
              <blockquote className="flex-1">
                <p className="text-foreground leading-relaxed text-sm">
                  &quot;{testimonial.quote}&quot;
                </p>
              </blockquote>

              {/* Author */}
              <div className="flex items-center gap-4 mt-6 pt-6 border-t border-border-muted">
                <div className="relative h-12 w-12 rounded-full overflow-hidden ring-2 ring-primary/20">
                  <Image
                    src={testimonial.avatar}
                    alt={testimonial.author}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <div>
                  <div className="font-semibold text-foreground text-sm">
                    {testimonial.author}
                  </div>
                  <div className="text-xs text-foreground-muted">
                    {testimonial.role}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
});

TestimonialsSection.displayName = "TestimonialsSection";

export { TestimonialsSection };
