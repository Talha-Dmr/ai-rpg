"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { TurnOrder } from "./turn-order";
import { CharacterQuickStats } from "./character-quick-stats";
import { CharacterSheet } from "./character-sheet";
import { EditCharacterModal } from "./edit-character-modal";
import { Character } from "@/lib/api-client";
import { Pencil } from "lucide-react";

interface PlayRightPanelProps {
  collapsed?: boolean;
  character?: Character | null;
  characterLoading?: boolean;
  campaignId?: string;
  onCharacterUpdate?: (character: Character) => void;
}

export function PlayRightPanel({
  collapsed = false,
  character = null,
  characterLoading,
  campaignId,
  onCharacterUpdate,
}: PlayRightPanelProps) {
  const [activeSection, setActiveSection] = React.useState<"combat" | "stats">(
    "stats",
  );
  const [statsView, setStatsView] = React.useState<"quick" | "full">("quick");
  const [editModalOpen, setEditModalOpen] = React.useState(false);
  const [localCharacter, setLocalCharacter] = React.useState(character);

  // Sync local character with prop
  React.useEffect(() => {
    setLocalCharacter(character);
  }, [character]);

  const handleCharacterUpdate = (updatedCharacter: Character) => {
    setLocalCharacter(updatedCharacter);
    onCharacterUpdate?.(updatedCharacter);
  };

  return (
    <>
      <aside className="flex w-72 flex-col border-l border-border bg-surface overflow-hidden">
        {/* Section Tabs */}
        <div className="flex border-b border-border">
          <button
            onClick={() => setActiveSection("stats")}
            className={cn(
              "flex-1 px-4 py-2.5 text-sm font-medium transition-colors",
              activeSection === "stats"
                ? "text-primary border-b-2 border-primary"
                : "text-foreground-muted hover:text-foreground",
            )}
          >
            Stats
          </button>
          <button
            onClick={() => setActiveSection("combat")}
            className={cn(
              "flex-1 px-4 py-2.5 text-sm font-medium transition-colors",
              activeSection === "combat"
                ? "text-primary border-b-2 border-primary"
                : "text-foreground-muted hover:text-foreground",
            )}
          >
            Combat
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeSection === "combat" ? (
            <TurnOrder
              campaignId={campaignId || ""}
              currentCharacterId={character?.id}
            />
          ) : (
            <div className="space-y-3">
              {/* View Toggle & Edit Button */}
              <div className="flex items-center gap-2">
                <div className="flex flex-1 rounded-lg bg-secondary p-1">
                  <button
                    onClick={() => setStatsView("quick")}
                    className={cn(
                      "flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                      statsView === "quick"
                        ? "bg-surface text-foreground shadow-sm"
                        : "text-foreground-muted hover:text-foreground",
                    )}
                  >
                    Quick
                  </button>
                  <button
                    onClick={() => setStatsView("full")}
                    className={cn(
                      "flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                      statsView === "full"
                        ? "bg-surface text-foreground shadow-sm"
                        : "text-foreground-muted hover:text-foreground",
                    )}
                  >
                    Full Sheet
                  </button>
                </div>

                {/* Edit Button */}
                {localCharacter && (
                  <button
                    onClick={() => setEditModalOpen(true)}
                    className="p-2 rounded-lg bg-secondary text-foreground-muted hover:text-foreground hover:bg-secondary/80 transition-colors"
                    title="Edit Character"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Character Stats Content */}
              {statsView === "quick" ? (
                <CharacterQuickStats
                  character={localCharacter}
                  loading={characterLoading}
                />
              ) : (
                <CharacterSheet
                  character={localCharacter}
                  loading={characterLoading}
                />
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Edit Character Modal */}
      <EditCharacterModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        character={localCharacter}
        onSuccess={handleCharacterUpdate}
      />
    </>
  );
}
