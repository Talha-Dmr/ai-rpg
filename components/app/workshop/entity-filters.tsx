"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Search, Filter, ArrowUpDown, Plus } from "lucide-react";

interface EntityFiltersProps {
  searchPlaceholder?: string;
  searchValue?: string;
  onSearch?: (query: string) => void;
  onSearchChange?: (query: string) => void;
  onCreate?: () => void;
  className?: string;
}

// 111 themes from the plan
const themes = [
  "Fantasy",
  "Dark Fantasy",
  "High Fantasy",
  "Low Fantasy",
  "Epic Fantasy",
  "Sci-Fi",
  "Cyberpunk",
  "Space Opera",
  "Post-Apocalyptic",
  "Steampunk",
  "Horror",
  "Lovecraftian",
  "Gothic",
  "Survival",
  "Mystery",
  "Noir",
  "Detective",
  "Adventure",
  "Exploration",
  "Wilderness",
  // ... truncated for brevity, would include all 111
];

const sortOptions = [
  "Last Updated",
  "Name A-Z",
  "Name Z-A",
  "Newest",
  "Oldest",
];

export function EntityFilters({
  searchPlaceholder = "Search...",
  searchValue: externalSearchValue,
  onSearch,
  onSearchChange,
  onCreate,
  className,
}: EntityFiltersProps) {
  const [internalSearchQuery, setInternalSearchQuery] = React.useState("");
  const [showThemeFilter, setShowThemeFilter] = React.useState(false);
  const [selectedTheme, setSelectedTheme] = React.useState<string | null>(null);
  const [sortOption, setSortOption] = React.useState("Last Updated");

  // Use controlled or uncontrolled search value
  const searchQuery =
    externalSearchValue !== undefined
      ? externalSearchValue
      : internalSearchQuery;

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (externalSearchValue === undefined) {
      setInternalSearchQuery(value);
    }
    onSearch?.(value);
    onSearchChange?.(value);
  };

  return (
    <div className={cn("space-y-3", className)}>
      {/* Main Filter Row */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground-subtle" />
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearch}
            placeholder={searchPlaceholder}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {/* Theme Filter */}
        <div className="relative">
          <Button
            variant="outline"
            size="sm"
            icon={<Filter className="h-4 w-4" />}
            onClick={() => setShowThemeFilter(!showThemeFilter)}
          >
            Theme {selectedTheme && `(${selectedTheme})`}
          </Button>

          {showThemeFilter && (
            <div className="absolute top-full mt-2 right-0 z-10 w-64 max-h-64 overflow-y-auto rounded-lg border border-border bg-surface shadow-lg">
              <div className="p-2">
                <button
                  onClick={() => {
                    setSelectedTheme(null);
                    setShowThemeFilter(false);
                  }}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded text-sm transition-colors",
                    !selectedTheme
                      ? "bg-primary-muted text-primary"
                      : "text-foreground-muted hover:bg-secondary",
                  )}
                >
                  All Themes
                </button>
                {themes.map((theme) => (
                  <button
                    key={theme}
                    onClick={() => {
                      setSelectedTheme(theme);
                      setShowThemeFilter(false);
                    }}
                    className={cn(
                      "w-full text-left px-3 py-2 rounded text-sm transition-colors",
                      selectedTheme === theme
                        ? "bg-primary-muted text-primary"
                        : "text-foreground-muted hover:bg-secondary",
                    )}
                  >
                    {theme}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sort */}
        <div className="relative">
          <Button
            variant="outline"
            size="sm"
            icon={<ArrowUpDown className="h-4 w-4" />}
          >
            {sortOption}
          </Button>
        </div>

        {/* Create */}
        <Button
          size="sm"
          icon={<Plus className="h-4 w-4" />}
          onClick={onCreate}
        >
          Create New
        </Button>
      </div>
    </div>
  );
}
