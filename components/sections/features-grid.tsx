import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import {
  Sword,
  Users,
  BookOpen,
  Image as ImageIcon,
  Globe,
  Wand2,
  MessageSquare,
  Map,
  Crown,
  Dices,
  Clock,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
  image: string;
  emoji?: string;
}

const features: Feature[] = [
  {
    icon: Wand2,
    title: "AI Dungeon Master",
    description:
      "Experience intelligent AI that adapts to your choices and narrates immersive adventures.",
    image:
      "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=400&h=300&fit=crop&q=80",
    emoji: "🧙‍♂️",
  },
  {
    icon: Users,
    title: "Character Creation",
    description:
      "Build unique characters with deep backstories and rich personalities.",
    image:
      "https://images.unsplash.com/photo-1551269901-5c5e14c25df7?w=400&h=300&fit=crop&q=80",
    emoji: "🗡️",
  },
  {
    icon: Sword,
    title: "Dynamic Combat",
    description:
      "Engage in tactical turn-based combat with AI-managed enemies.",
    image:
      "https://images.unsplash.com/photo-1569974498991-d3c12a504f95?w=400&h=300&fit=crop&q=80",
    emoji: "⚔️",
  },
  {
    icon: Globe,
    title: "World Building",
    description: "Create expansive worlds with custom locations and lore.",
    image:
      "https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=400&h=300&fit=crop&q=80",
    emoji: "🗺️",
  },
  {
    icon: ImageIcon,
    title: "AI Art Generation",
    description:
      "Bring your characters and scenes to life with AI-generated artwork.",
    image:
      "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?w=400&h=300&fit=crop&q=80",
    emoji: "🎨",
  },
  {
    icon: Map,
    title: "Interactive Maps",
    description: "Explore detailed world maps with discoverable locations.",
    image:
      "https://images.unsplash.com/photo-1524661135-423995f22d0b?w=400&h=300&fit=crop&q=80",
    emoji: "🧭",
  },
  {
    icon: Crown,
    title: "Campaign Management",
    description: "Organize quests, track progress, and manage NPCs.",
    image:
      "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&h=300&fit=crop&q=80",
    emoji: "👑",
  },
  {
    icon: MessageSquare,
    title: "Natural Dialogue",
    description: "Engage in meaningful conversations with dynamic NPCs.",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=300&fit=crop&q=80",
    emoji: "💬",
  },
  {
    icon: Dices,
    title: "Dice Rolling",
    description: "Built-in dice system with all common RPG mechanics.",
    image:
      "https://images.unsplash.com/photo-1606503153255-59d8b8b82176?w=400&h=300&fit=crop&q=80",
    emoji: "🎲",
  },
  {
    icon: Clock,
    title: "Play Anytime",
    description: "No scheduling conflicts. Your AI DM is always ready.",
    image:
      "https://images.unsplash.com/photo-1504851149312-7a075b496cc7?w=400&h=300&fit=crop&q=80",
    emoji: "⏰",
  },
  {
    icon: Sparkles,
    title: "Infinite Adventures",
    description: "The AI generates endless quests and story opportunities.",
    image:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&h=300&fit=crop&q=80",
    emoji: "✨",
  },
  {
    icon: BookOpen,
    title: "Rulesets & Systems",
    description: "Support for D&D 5e, Pathfinder, and custom rules.",
    image:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=300&fit=crop&q=80",
    emoji: "📚",
  },
];

export interface FeaturesGridProps extends React.HTMLAttributes<HTMLElement> {
  columns?: 2 | 3 | 4;
  showImages?: boolean;
}

const FeaturesGrid = React.forwardRef<HTMLElement, FeaturesGridProps>(
  ({ className, columns = 4, showImages = true, ...props }, ref) => {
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

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Section header */}
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Everything for your next adventure
            </h2>
            <p className="mt-4 text-lg text-foreground-muted">
              A complete AI-powered TTRPG experience with all the tools you need
              to create, play, and share epic campaigns.
            </p>
          </div>

          {/* Features grid */}
          <div
            className={cn(
              "grid gap-4",
              columns === 4
                ? "sm:grid-cols-2 lg:grid-cols-4"
                : columns === 3
                  ? "md:grid-cols-2 lg:grid-cols-3"
                  : "md:grid-cols-2",
            )}
          >
            {features.map((feature, index) => (
              <div
                key={index}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <Card
                  variant="default"
                  padding="none"
                  className="group h-full overflow-hidden border border-border/50 bg-surface hover:border-primary/30 transition-colors duration-300"
                >
                  {/* Feature image */}
                  {showImages && (
                    <div className="relative h-28 overflow-hidden">
                      <Image
                        src={feature.image}
                        alt={feature.title}
                        fill
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        unoptimized
                      />
                      {/* Gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/30 to-transparent" />
                      {/* Emoji overlay */}
                      <div className="absolute bottom-2 left-3 text-2xl drop-shadow-md">
                        {feature.emoji}
                      </div>
                    </div>
                  )}

                  <div className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex shrink-0 items-center justify-center h-8 w-8 rounded-lg bg-primary-muted text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                        <feature.icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground text-sm mb-1">
                          {feature.title}
                        </h3>
                        <p className="text-xs text-foreground-muted leading-relaxed">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  },
);

FeaturesGrid.displayName = "FeaturesGrid";

export { FeaturesGrid };
