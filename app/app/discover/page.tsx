"use client";

import * as React from "react";
import { DashboardCarousel } from "@/components/app/dashboard/dashboard-carousel";
import { WorldCard } from "@/components/app/dashboard/world-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Filter, ArrowUpDown, Star, AlertCircle } from "lucide-react";
import { useWorlds, useWorldThemes } from "@/hooks/use-api";
import type { WorldListParams } from "@/lib/api-client";

// Default themes to show if API fails or returns empty
const defaultThemes = [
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

export default function DiscoverPage() {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedTheme, setSelectedTheme] = React.useState<string | null>(null);
  const [sortBy, setSortBy] = React.useState<"popular" | "new" | "name">(
    "popular",
  );
  const [debouncedSearch, setDebouncedSearch] = React.useState("");

  // Debounce search input
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Build params for API call
  const params: WorldListParams = React.useMemo(() => {
    const p: WorldListParams = { sort: sortBy };
    if (debouncedSearch) p.search = debouncedSearch;
    if (selectedTheme) p.theme = selectedTheme;
    return p;
  }, [debouncedSearch, selectedTheme, sortBy]);

  // Fetch worlds and themes
  const {
    worlds,
    loading: worldsLoading,
    error: worldsError,
  } = useWorlds(params);
  const { themes: apiThemes, loading: themesLoading } = useWorldThemes();

  // Use API themes or fallback to defaults
  const themes = apiThemes.length > 0 ? apiThemes : defaultThemes;

  // Split worlds into sections
  const trendingWorlds = React.useMemo(() => {
    if (!worlds) return [];
    // For now, just show first 6 as "trending"
    // In production, this would be based on actual metrics
    return worlds.slice(0, 6);
  }, [worlds]);

  const newWorlds = React.useMemo(() => {
    if (!worlds) return [];
    // Show worlds sorted by created_at for "new" section
    return [...worlds]
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )
      .slice(0, 6);
  }, [worlds]);

  // Mock top creators (would come from API in production)
  const topCreators = [
    { id: "1", name: "WorldBuilder", worlds: 12, plays: 125000 },
    { id: "2", name: "NeonDreamer", worlds: 8, plays: 98000 },
    { id: "3", name: "VoidWalker", worlds: 15, plays: 87000 },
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
            variant={sortBy === "popular" ? "primary" : "outline"}
            size="sm"
            onClick={() => setSortBy("popular")}
          >
            Popular
          </Button>

          <Button
            variant={sortBy === "new" ? "primary" : "outline"}
            size="sm"
            onClick={() => setSortBy("new")}
          >
            New
          </Button>

          <Button
            variant={sortBy === "name" ? "primary" : "outline"}
            size="sm"
            onClick={() => setSortBy("name")}
          >
            Name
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
          {themesLoading ? (
            <div className="flex gap-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-6 w-20" />
              ))}
            </div>
          ) : (
            themes.map((theme) => (
              <Badge
                key={theme}
                variant={selectedTheme === theme ? "default" : "secondary"}
                className="cursor-pointer"
                onClick={() => setSelectedTheme(theme)}
              >
                {theme}
              </Badge>
            ))
          )}
        </div>
      </div>

      {/* Error State */}
      {worldsError && (
        <div className="px-6 mb-6">
          <div className="flex items-center gap-2 p-4 rounded-lg bg-destructive/10 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <span>{worldsError}</span>
          </div>
        </div>
      )}

      {/* Loading State */}
      {worldsLoading && (
        <div className="px-6 mb-6">
          <div className="flex items-center gap-4">
            <Skeleton className="h-8 w-32" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-64 w-full rounded-xl" />
            ))}
          </div>
        </div>
      )}

      {/* World Sections - only show when not loading and no error */}
      {!worldsLoading && !worldsError && (
        <>
          {/* Trending Section */}
          {trendingWorlds.length > 0 && (
            <DashboardCarousel
              title="Trending Worlds"
              subtitle="Most popular this week"
              itemWidth="md"
            >
              {trendingWorlds.map((world) => (
                <WorldCard
                  key={world.id}
                  id={world.id}
                  title={world.name}
                  description={world.description || undefined}
                  image={world.image}
                  theme={world.theme || undefined}
                  creator={
                    world.creator
                      ? {
                          name: world.creator.name,
                          avatar: world.creator.avatar,
                        }
                      : undefined
                  }
                  metrics={world.metrics}
                  isFeatured={world.is_featured}
                />
              ))}
            </DashboardCarousel>
          )}

          {/* New Worlds */}
          {newWorlds.length > 0 && (
            <DashboardCarousel
              title="New & Noteworthy"
              subtitle="Fresh worlds worth exploring"
              itemWidth="md"
            >
              {newWorlds.map((world) => (
                <WorldCard
                  key={world.id}
                  id={world.id}
                  title={world.name}
                  description={world.description || undefined}
                  image={world.image}
                  theme={world.theme || undefined}
                  creator={
                    world.creator
                      ? {
                          name: world.creator.name,
                          avatar: world.creator.avatar,
                        }
                      : undefined
                  }
                  metrics={world.metrics}
                />
              ))}
            </DashboardCarousel>
          )}

          {/* Empty State */}
          {worlds.length === 0 && (
            <div className="px-6 py-12 text-center">
              <p className="text-foreground-muted text-lg">
                No worlds found
                {searchQuery && ` matching "${searchQuery}"`}
                {selectedTheme && ` in "${selectedTheme}"`}
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedTheme(null);
                }}
              >
                Clear filters
              </Button>
            </div>
          )}
        </>
      )}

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
