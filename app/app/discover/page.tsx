"use client";

import * as React from "react";
import { DashboardCarousel } from "@/components/app/dashboard/dashboard-carousel";
import { WorldCard } from "@/components/app/dashboard/world-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, ArrowUpDown, Star } from "lucide-react";

// Mock discover data
const trendingWorlds = [
  {
    id: "1",
    title: "Eldoria - Realm of Magic",
    description: "A vast fantasy world filled with ancient magic.",
    theme: "Fantasy",
    creator: { name: "WorldBuilder", avatar: null },
    metrics: { plays: 45420, likes: 12420, clones: 1856 },
    isFeatured: true,
  },
  {
    id: "2",
    title: "Neon City 2099",
    description: "Cyberpunk dystopia in a sprawling megacity.",
    theme: "Cyberpunk",
    creator: { name: "NeonDreamer", avatar: null },
    metrics: { plays: 38750, likes: 9100, clones: 1423 },
    isFeatured: true,
  },
  {
    id: "3",
    title: "The Shattered Realms",
    description: "A world broken by ancient cataclysm.",
    theme: "Dark Fantasy",
    creator: { name: "VoidWalker", avatar: null },
    metrics: { plays: 32100, likes: 7890, clones: 1254 },
  },
];

const newWorlds = [
  {
    id: "4",
    title: "Aetheria",
    description: "Floating islands in an endless sky.",
    theme: "Fantasy",
    creator: { name: "SkyPilot", avatar: null },
    metrics: { plays: 1250, likes: 342, clones: 56 },
  },
  {
    id: "5",
    title: "Deep Space Station Omega",
    description: "Survival horror on an abandoned station.",
    theme: "Horror",
    creator: { name: "HorrorMaster", avatar: null },
    metrics: { plays: 890, likes: 234, clones: 45 },
  },
];

const topCreators = [
  { id: "1", name: "WorldBuilder", worlds: 12, plays: 125000 },
  { id: "2", name: "NeonDreamer", worlds: 8, plays: 98000 },
  { id: "3", name: "VoidWalker", worlds: 15, plays: 87000 },
];

export default function DiscoverPage() {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedTheme, setSelectedTheme] = React.useState<string | null>(null);

  const themes = [
    "Fantasy",
    "Dark Fantasy",
    "Sci-Fi",
    "Cyberpunk",
    "Horror",
    "Post-Apocalyptic",
    "Steampunk",
    "Mystery",
    "Adventure",
  ];

  return (
    <div className="min-h-screen pb-8">
      {/* Page Header */}
      <div className="px-6 pt-6 mb-4">
        <h1 className="text-2xl font-bold text-foreground">Discover Worlds</h1>
        <p className="text-foreground-muted mt-1">
          Explore amazing worlds created by the community
        </p>
      </div>

      {/* Search & Filters */}
      <div className="px-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground-subtle" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search worlds..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <Button
            variant="outline"
            size="sm"
            icon={<Filter className="h-4 w-4" />}
          >
            Filter
          </Button>

          <Button
            variant="outline"
            size="sm"
            icon={<ArrowUpDown className="h-4 w-4" />}
          >
            Sort
          </Button>
        </div>

        {/* Theme Pills */}
        <div className="flex flex-wrap gap-2">
          <Badge
            variant={selectedTheme === null ? "default" : "secondary"}
            className="cursor-pointer"
            onClick={() => setSelectedTheme(null)}
          >
            All
          </Badge>
          {themes.map((theme) => (
            <Badge
              key={theme}
              variant={selectedTheme === theme ? "default" : "secondary"}
              className="cursor-pointer"
              onClick={() => setSelectedTheme(theme)}
            >
              {theme}
            </Badge>
          ))}
        </div>
      </div>

      {/* Trending Section */}
      <DashboardCarousel
        title="Trending Worlds"
        subtitle="Most popular this week"
        itemWidth="md"
      >
        {trendingWorlds.map((world) => (
          <WorldCard key={world.id} {...world} />
        ))}
      </DashboardCarousel>

      {/* New Worlds */}
      <DashboardCarousel
        title="New & Noteworthy"
        subtitle="Fresh worlds worth exploring"
        itemWidth="md"
      >
        {newWorlds.map((world) => (
          <WorldCard key={world.id} {...world} />
        ))}
      </DashboardCarousel>

      {/* Top Creators */}
      <section className="px-6 py-6">
        <div className="flex items-center gap-2 mb-4">
          <Star className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">
            Top Creators
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {topCreators.map((creator, index) => (
            <div
              key={creator.id}
              className="flex items-center gap-4 p-4 rounded-xl border border-border bg-surface hover:border-primary/50 transition-colors cursor-pointer"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                #{index + 1}
              </div>
              <div className="flex-1">
                <p className="font-medium text-foreground">{creator.name}</p>
                <p className="text-sm text-foreground-muted">
                  {creator.worlds} worlds • {(creator.plays / 1000).toFixed(0)}K
                  plays
                </p>
              </div>
              <Button variant="outline" size="sm">
                Follow
              </Button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
