"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Search, Filter, ArrowUpDown, Plus } from "lucide-react";

interface CharacterSelectFiltersProps {
  onSearch?: (query: string) => void;
  onCreate?: () => void;
  className?: string;
}

const sortOptions = [
  "Name A-Z",
  "Name Z-A",
  "Level High-Low",
  "Level Low-High",
  "Recently Used",
];

export function CharacterSelectFilters({
  onSearch,
  onCreate,
  className,
}: CharacterSelectFiltersProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [showFilters, setShowFilters] = React.useState(false);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    onSearch?.(e.target.value);
  };

  return (
    <div className={cn("flex items-center gap-3", className)}>
      {/* Search */}
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground-subtle" />
        <input
          type="text"
          value={searchQuery}
          onChange={handleSearch}
          placeholder="Search characters..."
          className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Filter */}
      <Button
        variant="outline"
        size="sm"
        icon={<Filter className="h-4 w-4" />}
        onClick={() => setShowFilters(!showFilters)}
      >
        Filter
      </Button>

      {/* Sort */}
      <Button
        variant="outline"
        size="sm"
        icon={<ArrowUpDown className="h-4 w-4" />}
      >
        Sort
      </Button>

      {/* Create */}
      <Button size="sm" icon={<Plus className="h-4 w-4" />} onClick={onCreate}>
        Character
      </Button>
    </div>
  );
}
