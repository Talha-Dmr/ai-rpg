import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

interface UseCase {
  title: string;
  description: string;
  image: string;
  features: string[];
}

const useCases: UseCase[] = [
  {
    title: "Interactive Fiction",
    description:
      "Create branching narratives where readers make meaningful choices that shape the story's outcome.",
    image: "/images/use-case-fiction.svg",
    features: [
      "Multiple story paths",
      "Reader choices matter",
      "Dynamic endings",
    ],
  },
  {
    title: "Tabletop RPG Campaigns",
    description:
      "Design epic campaigns for your D&D group with rich lore, NPCs, and questlines.",
    image: "/images/use-case-rpg.svg",
    features: ["World building tools", "NPC generators", "Quest management"],
  },
  {
    title: "Educational Content",
    description:
      "Build engaging educational experiences that adapt to learner choices and progress.",
    image: "/images/use-case-education.svg",
    features: ["Adaptive learning", "Progress tracking", "Interactive quizzes"],
  },
];

export interface UseCasesSectionProps extends React.HTMLAttributes<HTMLElement> {}

const UseCasesSection = React.forwardRef<HTMLElement, UseCasesSectionProps>(
  ({ className, ...props }, ref) => {
    return (
      <section
        ref={ref}
        className={cn("py-24 bg-surface", className)}
        {...props}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Section header */}
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Built for every kind of storyteller
            </h2>
            <p className="mt-4 text-lg text-foreground-muted">
              Whether you're writing interactive fiction, running RPG campaigns,
              or creating educational content, Fables has you covered.
            </p>
          </div>

          {/* Use cases */}
          <div className="space-y-24">
            {useCases.map((useCase, index) => (
              <div
                key={index}
                className={cn(
                  "grid md:grid-cols-2 gap-12 items-center",
                  index % 2 === 1 && "md:flex-row-reverse",
                )}
              >
                {/* Image placeholder */}
                <div
                  className={cn(
                    "aspect-[4/3] rounded-2xl bg-gradient-to-br from-primary-muted to-accent-muted border border-border flex items-center justify-center",
                    index % 2 === 1 && "md:order-2",
                  )}
                >
                  <span className="text-foreground-muted text-sm">
                    {useCase.title} Illustration
                  </span>
                </div>

                {/* Content */}
                <div className={cn(index % 2 === 1 && "md:order-1")}>
                  <h3 className="text-2xl font-bold text-foreground mb-4">
                    {useCase.title}
                  </h3>
                  <p className="text-foreground-muted mb-6 leading-relaxed">
                    {useCase.description}
                  </p>
                  <ul className="space-y-3 mb-8">
                    {useCase.features.map((feature, featureIndex) => (
                      <li
                        key={featureIndex}
                        className="flex items-center gap-3"
                      >
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-muted text-primary">
                          <svg
                            className="h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </span>
                        <span className="text-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant="outline"
                    icon={<ArrowRight className="h-4 w-4" />}
                    iconPosition="right"
                  >
                    Learn More
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  },
);

UseCasesSection.displayName = "UseCasesSection";

export { UseCasesSection };
