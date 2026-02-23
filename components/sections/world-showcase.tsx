import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import { Globe, Sparkles, Users, Map } from "lucide-react";

interface World {
  name: string;
  description: string;
  image: string;
  players: string;
  campaigns: string;
}

const worlds: World[] = [
  {
    name: "Eldoria",
    description: "A mystical realm of ancient magic and forgotten kingdoms",
    image:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&h=400&fit=crop&q=80",
    players: "12.5k",
    campaigns: "3.2k",
  },
  {
    name: "Shadowfen",
    description: "Dark forests and treacherous swamps filled with secrets",
    image:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600&h=400&fit=crop&q=80",
    players: "8.3k",
    campaigns: "2.1k",
  },
  {
    name: "Crystalline Peaks",
    description: "Mountain kingdoms carved from living crystal",
    image:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&h=400&fit=crop&q=80",
    players: "6.7k",
    campaigns: "1.8k",
  },
  {
    name: "The Void Realms",
    description: "Reality-bending dimensions beyond mortal comprehension",
    image:
      "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=600&h=400&fit=crop&q=80",
    players: "4.2k",
    campaigns: "1.1k",
  },
];

export interface WorldShowcaseProps extends React.HTMLAttributes<HTMLElement> {}

const WorldShowcase = React.forwardRef<HTMLElement, WorldShowcaseProps>(
  ({ className, ...props }, ref) => {
    return (
      <section
        ref={ref}
        className={cn(
          "py-24 bg-background relative overflow-hidden",
          className,
        )}
        {...props}
      >
        {/* Background effects */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute left-0 top-0 w-full h-full bg-gradient-to-b from-surface/50 via-transparent to-surface/50" />
          <div className="absolute left-1/4 top-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute right-1/4 bottom-1/4 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Section header */}
          <div className="mx-auto max-w-2xl text-center mb-16">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary-muted/50 px-4 py-1.5 text-sm font-medium text-primary mb-4">
              <Globe className="h-4 w-4" />
              Explore Worlds
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Discover infinite realms
            </h2>
            <p className="mt-4 text-lg text-foreground-muted">
              Jump into pre-built worlds or create your own. Each realm offers
              unique adventures, creatures, and stories waiting to be explored.
            </p>
          </div>

          {/* Worlds grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {worlds.map((world, index) => (
              <Card
                key={index}
                variant="default"
                padding="none"
                className="group overflow-hidden border border-border/50 bg-surface hover:border-primary/30 transition-colors duration-300 cursor-pointer"
              >
                {/* World image */}
                <div className="relative h-40 overflow-hidden">
                  <Image
                    src={world.image}
                    alt={world.name}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    sizes="(max-width: 768px) 50vw, 25vw"
                    unoptimized
                  />
                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/20 to-transparent" />

                  {/* World name overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="font-bold text-white text-lg drop-shadow-lg">
                      {world.name}
                    </h3>
                  </div>

                  {/* Play button overlay */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="h-12 w-12 rounded-full bg-primary/90 flex items-center justify-center backdrop-blur-sm shadow-lg transform scale-90 group-hover:scale-100 transition-transform duration-300">
                      <Sparkles className="h-5 w-5 text-white" />
                    </div>
                  </div>
                </div>

                {/* World info */}
                <div className="p-4">
                  <p className="text-sm text-foreground-muted mb-3 line-clamp-2">
                    {world.description}
                  </p>

                  {/* Stats */}
                  <div className="flex items-center justify-between text-xs text-foreground-subtle">
                    <div className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      <span>{world.players} players</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Map className="h-3 w-3" />
                      <span>{world.campaigns} campaigns</span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Create your own world CTA */}
          <div className="mt-12 text-center">
            <p className="text-foreground-muted text-sm">
              Or{" "}
              <span className="text-primary font-medium cursor-pointer hover:underline">
                create your own world
              </span>{" "}
              from scratch
            </p>
          </div>
        </div>
      </section>
    );
  },
);

WorldShowcase.displayName = "WorldShowcase";

export { WorldShowcase };
