"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CharacterSelectCard } from "@/components/app/character/character-select-card";
import { CharacterSelectFilters } from "@/components/app/character/character-select-filters";

// Mock data
const mockCharacters = [
  {
    id: "1",
    name: "Thorin Ironforge",
    race: "Mountain Dwarf",
    class: "Fighter",
    alignment: "Lawful Good",
    level: 5,
    hp: 45,
    ac: 16,
    stats: { str: 18, dex: 12, con: 16, int: 10, wis: 14, cha: 8 },
    isOwned: true,
  },
  {
    id: "2",
    name: "Elara Moonshadow",
    race: "Moon Elf",
    class: "Wizard",
    alignment: "Chaotic Good",
    level: 4,
    hp: 24,
    ac: 13,
    stats: { str: 8, dex: 14, con: 12, int: 18, wis: 16, cha: 10 },
    creator: "FeaturedCreator",
    isFeatured: true,
  },
  {
    id: "3",
    name: "Grimjaw",
    race: "Half-Orc",
    class: "Barbarian",
    alignment: "Chaotic Neutral",
    level: 5,
    hp: 55,
    ac: 14,
    stats: { str: 18, dex: 14, con: 16, int: 8, wis: 10, cha: 12 },
    isOwned: true,
  },
  {
    id: "4",
    name: "Lyra Swiftfoot",
    race: "Halfling",
    class: "Rogue",
    alignment: "Neutral Good",
    level: 3,
    hp: 18,
    ac: 15,
    stats: { str: 8, dex: 18, con: 12, int: 14, wis: 12, cha: 14 },
    creator: "Talha_Dmr",
  },
  {
    id: "5",
    name: "Zephyros",
    race: "Aasimar",
    class: "Paladin",
    alignment: "Lawful Good",
    level: 6,
    hp: 48,
    ac: 18,
    stats: { str: 16, dex: 10, con: 14, int: 10, wis: 14, cha: 18 },
    creator: "FeaturedCreator",
    isFeatured: true,
  },
  {
    id: "6",
    name: "Nyx Shadowveil",
    race: "Drow",
    class: "Sorcerer",
    alignment: "Neutral Evil",
    level: 4,
    hp: 22,
    ac: 12,
    stats: { str: 8, dex: 14, con: 12, int: 12, wis: 10, cha: 18 },
    creator: "DarkArts",
  },
];

interface CharacterSelectPageProps {
  params: Promise<{
    campaignId: string;
  }>;
}

export default function CharacterSelectPage({
  params,
}: CharacterSelectPageProps) {
  const [activeTab, setActiveTab] = React.useState<"all" | "mine">("all");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  // Filter characters based on tab
  const filteredCharacters =
    activeTab === "mine"
      ? mockCharacters.filter((c) => c.isOwned)
      : mockCharacters;

  const selectedCharacter = mockCharacters.find((c) => c.id === selectedId);

  return (
    <div className="min-h-screen pb-8">
      {/* World Badge Header */}
      <div className="px-6 pt-6 mb-4">
        <div className="flex items-center gap-3">
          <Badge variant="secondary" className="text-sm">
            Odrun Fell
          </Badge>
        </div>
      </div>

      {/* Page Header */}
      <div className="px-6 mb-4">
        <h1 className="text-2xl font-bold text-foreground">Character Select</h1>
        <p className="text-foreground-muted mt-1">
          Choose an existing character or create a new one
        </p>
      </div>

      {/* Tabs */}
      <div className="px-6 mb-4">
        <div className="flex border-b border-border">
          <button
            onClick={() => setActiveTab("all")}
            className={cn(
              "px-4 py-2 text-sm font-medium transition-colors relative",
              activeTab === "all"
                ? "text-primary"
                : "text-foreground-muted hover:text-foreground",
            )}
          >
            All Characters
            {activeTab === "all" && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
          <button
            onClick={() => setActiveTab("mine")}
            className={cn(
              "px-4 py-2 text-sm font-medium transition-colors relative",
              activeTab === "mine"
                ? "text-primary"
                : "text-foreground-muted hover:text-foreground",
            )}
          >
            My Characters
            {activeTab === "mine" && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="px-6 mb-6">
        <CharacterSelectFilters
          onCreate={() => console.log("Create character")}
        />
      </div>

      {/* Character Grid */}
      <div className="px-6">
        {filteredCharacters.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-foreground-muted mb-4">
              {activeTab === "mine"
                ? "You haven't created any characters yet."
                : "No characters found."}
            </p>
            <button
              onClick={() => console.log("Create character")}
              className="text-primary hover:underline"
            >
              Create your first character
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredCharacters.map((character) => (
              <CharacterSelectCard
                key={character.id}
                {...character}
                selected={selectedId === character.id}
                onSelect={() => setSelectedId(character.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Selection Footer */}
      {selectedCharacter && (
        <div className="fixed bottom-0 left-64 right-0 bg-surface border-t border-border p-4">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <div>
              <p className="font-medium text-foreground">
                {selectedCharacter.name}
              </p>
              <p className="text-sm text-foreground-muted">
                {selectedCharacter.race} {selectedCharacter.class} - Level{" "}
                {selectedCharacter.level}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={() => setSelectedId(null)}>
                Cancel
              </Button>
              <Button>Select Character</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
