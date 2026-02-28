"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CharacterSelectCard } from "@/components/app/character/character-select-card";
import { CharacterSelectFilters } from "@/components/app/character/character-select-filters";
import { CreateCharacterModal } from "@/components/app/campaigns/create-character-modal";
import { useCharacters } from "@/hooks/use-api";
import { api, Character } from "@/lib/api-client";

interface CharacterSelectPageProps {
  params: Promise<{
    campaignId: string;
  }>;
}

export default function CharacterSelectPage({
  params,
}: CharacterSelectPageProps) {
  const router = useRouter();
  const [resolvedParams, setResolvedParams] = React.useState<{
    campaignId: string;
  } | null>(null);
  const [activeTab, setActiveTab] = React.useState<"all" | "mine">("all");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = React.useState(false);
  const [selecting, setSelecting] = React.useState(false);

  // Resolve params promise
  React.useEffect(() => {
    params.then(setResolvedParams);
  }, [params]);

  const campaignId = resolvedParams?.campaignId || "";

  // Fetch characters for this campaign
  const { characters, loading, error, refetch } = useCharacters(campaignId);

  // Get current user ID to filter "my" characters
  const [currentUserId, setCurrentUserId] = React.useState<string | null>(null);

  React.useEffect(() => {
    // Get current user from Supabase
    import("@/lib/api-client").then(({ supabase }) => {
      supabase.auth.getUser().then(({ data }) => {
        if (data.user) {
          setCurrentUserId(data.user.id);
        }
      });
    });
  }, []);

  // Filter characters based on tab
  const filteredCharacters = React.useMemo(() => {
    if (activeTab === "mine" && currentUserId) {
      return characters.filter((c) => c.user_id === currentUserId);
    }
    return characters;
  }, [characters, activeTab, currentUserId]);

  const selectedCharacter = characters.find((c) => c.id === selectedId);

  // Handle character selection
  const handleSelectCharacter = async () => {
    if (!selectedCharacter || !campaignId) {
      console.log("Cannot select: ", { selectedCharacter, campaignId });
      return;
    }

    setSelecting(true);
    try {
      // Navigate to play page
      router.push(`/app/${campaignId}/play`);
    } catch (err) {
      console.error("Failed to select character:", err);
    } finally {
      setSelecting(false);
    }
  };

  // Handle character creation success
  const handleCharacterCreated = () => {
    refetch();
  };

  return (
    <div className="min-h-screen pb-8">
      {/* Page Header */}
      <div className="px-6 pt-6 mb-4">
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
        <CharacterSelectFilters onCreate={() => setCreateModalOpen(true)} />
      </div>

      {/* Loading State */}
      {loading && (
        <div className="px-6">
          <div className="text-center py-16">
            <p className="text-foreground-muted">Loading characters...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="px-6">
          <div className="text-center py-16">
            <p className="text-red-500 mb-4">{error}</p>
            <Button variant="outline" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        </div>
      )}

      {/* Character Grid */}
      {!loading && !error && (
        <div className="px-6">
          {filteredCharacters.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-foreground-muted mb-4">
                {activeTab === "mine"
                  ? "You haven't created any characters yet."
                  : "No characters found for this campaign."}
              </p>
              <Button onClick={() => setCreateModalOpen(true)}>
                Create your first character
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredCharacters.map((character) => (
                <CharacterSelectCard
                  key={character.id}
                  id={character.id}
                  name={character.name}
                  race={character.race || "Unknown"}
                  class={character.class || "Unknown"}
                  level={character.level}
                  hp={character.hp}
                  ac={character.ac}
                  stats={character.stats}
                  selected={selectedId === character.id}
                  onSelect={() => setSelectedId(character.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Selection Footer */}
      {selectedCharacter && (
        <div className="fixed bottom-0 left-0 right-0 bg-surface border-t border-border p-4 z-50">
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
              <Button onClick={handleSelectCharacter} disabled={selecting}>
                {selecting ? "Selecting..." : "Select Character"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Create Character Modal */}
      <CreateCharacterModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        campaignId={campaignId}
        onSuccess={handleCharacterCreated}
      />
    </div>
  );
}
