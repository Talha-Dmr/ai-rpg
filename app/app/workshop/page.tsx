"use client";

import * as React from "react";
import { EntityTabs, EntityTab } from "@/components/app/workshop/entity-tabs";
import { EntityFilters } from "@/components/app/workshop/entity-filters";
import { EntityCard } from "@/components/app/workshop/entity-card";

// Mock data
const mockEntities: Record<
  EntityTab,
  Array<{
    id: string;
    title: string;
    description: string;
    theme?: string;
    lastUpdated?: string;
  }>
> = {
  worlds: [
    {
      id: "1",
      title: "Eldoria",
      description:
        "A vast fantasy world filled with magic and ancient mysteries.",
      theme: "Fantasy",
      lastUpdated: "2 hours ago",
    },
    {
      id: "2",
      title: "Cyberpunk Neon City",
      description: "Dystopian future where corporations rule.",
      theme: "Cyberpunk",
      lastUpdated: "Yesterday",
    },
    {
      id: "3",
      title: "Odrun Fell",
      description: "Dark fantasy realm with ancient evils.",
      theme: "Dark Fantasy",
      lastUpdated: "3 days ago",
    },
  ],
  characters: [
    {
      id: "1",
      title: "Thorin Ironforge",
      description: "Dwarf Fighter, Level 5. Strong and loyal.",
      theme: "Fantasy",
    },
    {
      id: "2",
      title: "Elara Moonshadow",
      description: "Elf Wizard, Level 4. Keeper of ancient knowledge.",
      theme: "Fantasy",
    },
  ],
  races: [
    {
      id: "1",
      title: "Mountain Dwarf",
      description: "Sturdy folk of the high peaks.",
      theme: "Fantasy",
    },
    {
      id: "2",
      title: "Moon Elf",
      description: "Graceful beings of the night.",
      theme: "Fantasy",
    },
  ],
  classes: [
    {
      id: "1",
      title: "Battle Master",
      description: "Martial archetype focused on combat maneuvers.",
      theme: "Fantasy",
    },
  ],
  factions: [],
  monsters: [
    {
      id: "1",
      title: "Ancient Red Dragon",
      description: "A terrible wyrm of legendary power.",
      theme: "Fantasy",
    },
  ],
  items: [],
  spells: [],
  feats: [],
};

export default function WorkshopPage() {
  const [activeTab, setActiveTab] = React.useState<EntityTab>("worlds");

  const entities = mockEntities[activeTab];

  return (
    <div className="min-h-screen pb-8">
      {/* Page Header */}
      <div className="px-6 pt-6 mb-4">
        <h1 className="text-2xl font-bold text-foreground">Workshop</h1>
        <p className="text-foreground-muted mt-1">
          Create and manage your RPG content
        </p>
      </div>

      {/* Tabs */}
      <EntityTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        className="px-6"
      />

      {/* Filters */}
      <div className="px-6 py-4">
        <EntityFilters
          searchPlaceholder={`Search ${activeTab}...`}
          onCreate={() => console.log("Create:", activeTab)}
        />
      </div>

      {/* Entity Grid */}
      <div className="px-6">
        {entities.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-foreground-muted mb-4">
              You haven&apos;t created any {activeTab} yet.
            </p>
            <button
              onClick={() => console.log("Create:", activeTab)}
              className="text-primary hover:underline"
            >
              Create your first {activeTab.slice(0, -1)}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {entities.map((entity) => (
              <EntityCard
                key={entity.id}
                id={entity.id}
                type={
                  activeTab.slice(0, -1) as
                    | "world"
                    | "character"
                    | "race"
                    | "class"
                    | "faction"
                    | "monster"
                    | "item"
                    | "spell"
                    | "feat"
                }
                title={entity.title}
                description={entity.description}
                theme={entity.theme}
                lastUpdated={entity.lastUpdated}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
