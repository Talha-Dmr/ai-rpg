"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { EntityTabs, EntityTab } from "@/components/app/workshop/entity-tabs";
import { EntityFilters } from "@/components/app/workshop/entity-filters";
import { EntityCard } from "@/components/app/workshop/entity-card";
import { useMyWorlds } from "@/hooks/use-api";
import { useBaseCharacters } from "@/hooks/use-api";
import { useBaseRaces } from "@/hooks/use-api";
import { useBaseClasses } from "@/hooks/use-api";
import { useBaseFactions } from "@/hooks/use-api";
import { useBaseMonsters } from "@/hooks/use-api";
import { useBaseItems } from "@/hooks/use-api";
import { useBaseSpells } from "@/hooks/use-api";
import { useBaseFeats } from "@/hooks/use-api";
import type {
  WorkshopWorld,
  BaseCharacter,
  BaseRace,
  BaseClass,
  BaseFaction,
  BaseMonster,
  BaseItem,
  BaseSpell,
  BaseFeat,
} from "@/lib/api-client";
import { CreateWorldModal } from "@/components/app/workshop/create-world-modal";
import { CreateCharacterModal } from "@/components/app/workshop/create-character-modal";
import { CreateRaceModal } from "@/components/app/workshop/create-race-modal";
import { CreateClassModal } from "@/components/app/workshop/create-class-modal";
import { CreateFactionModal } from "@/components/app/workshop/create-faction-modal";
import { CreateMonsterModal } from "@/components/app/workshop/create-monster-modal";
import { CreateItemModal } from "@/components/app/workshop/create-item-modal";
import { CreateSpellModal } from "@/components/app/workshop/create-spell-modal";
import { CreateFeatModal } from "@/components/app/workshop/create-feat-modal";
import { Spinner } from "@/components/ui/spinner";

// All tabs are now implemented
const IMPLEMENTED_TABS: EntityTab[] = [
  "worlds",
  "characters",
  "races",
  "classes",
  "factions",
  "monsters",
  "items",
  "spells",
  "feats",
];

export default function WorkshopPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState<EntityTab>("worlds");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [createModalOpen, setCreateModalOpen] = React.useState(false);

  // World hooks
  const {
    worlds,
    loading: worldsLoading,
    error: worldsError,
    createWorld,
    refetch: refetchWorlds,
  } = useMyWorlds();

  // Base entity hooks
  const {
    characters,
    loading: charactersLoading,
    error: charactersError,
    createCharacter,
    refetch: refetchCharacters,
  } = useBaseCharacters();

  const {
    races,
    loading: racesLoading,
    error: racesError,
    createRace,
    refetch: refetchRaces,
  } = useBaseRaces();

  const {
    classes,
    loading: classesLoading,
    error: classesError,
    createClass,
    refetch: refetchClasses,
  } = useBaseClasses();

  const {
    factions,
    loading: factionsLoading,
    error: factionsError,
    createFaction,
    refetch: refetchFactions,
  } = useBaseFactions();

  const {
    monsters,
    loading: monstersLoading,
    error: monstersError,
    createMonster,
    refetch: refetchMonsters,
  } = useBaseMonsters();

  const {
    items,
    loading: itemsLoading,
    error: itemsError,
    createItem,
    refetch: refetchItems,
  } = useBaseItems();

  const {
    spells,
    loading: spellsLoading,
    error: spellsError,
    createSpell,
    refetch: refetchSpells,
  } = useBaseSpells();

  const {
    feats,
    loading: featsLoading,
    error: featsError,
    createFeat,
    refetch: refetchFeats,
  } = useBaseFeats();

  // Get current tab's data
  const getTabData = () => {
    switch (activeTab) {
      case "worlds":
        return {
          data: worlds,
          loading: worldsLoading,
          error: worldsError,
          refetch: refetchWorlds,
        };
      case "characters":
        return {
          data: characters,
          loading: charactersLoading,
          error: charactersError,
          refetch: refetchCharacters,
        };
      case "races":
        return {
          data: races,
          loading: racesLoading,
          error: racesError,
          refetch: refetchRaces,
        };
      case "classes":
        return {
          data: classes,
          loading: classesLoading,
          error: classesError,
          refetch: refetchClasses,
        };
      case "factions":
        return {
          data: factions,
          loading: factionsLoading,
          error: factionsError,
          refetch: refetchFactions,
        };
      case "monsters":
        return {
          data: monsters,
          loading: monstersLoading,
          error: monstersError,
          refetch: refetchMonsters,
        };
      case "items":
        return {
          data: items,
          loading: itemsLoading,
          error: itemsError,
          refetch: refetchItems,
        };
      case "spells":
        return {
          data: spells,
          loading: spellsLoading,
          error: spellsError,
          refetch: refetchSpells,
        };
      case "feats":
        return {
          data: feats,
          loading: featsLoading,
          error: featsError,
          refetch: refetchFeats,
        };
      default:
        return { data: [], loading: false, error: null, refetch: () => {} };
    }
  };

  const { data, loading, error, refetch } = getTabData();

  // Filter data by search query
  const filteredData = React.useMemo(() => {
    if (!searchQuery || !data) return data || [];
    const query = searchQuery.toLowerCase();
    return data.filter(
      (item: { name: string; description?: string | null }) =>
        item.name.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query),
    );
  }, [data, searchQuery]);

  // Handle create world
  const handleCreateWorld = async (data: {
    name: string;
    description?: string;
    theme?: string;
  }) => {
    const world = await createWorld(data);
    setCreateModalOpen(false);
    router.push(`/app/workshop/worlds/${world.id}`);
  };

  // Handle create character
  const handleCreateCharacter = async (data: {
    name: string;
    race?: string;
    class?: string;
    level?: number;
    description?: string;
  }) => {
    await createCharacter(data);
    setCreateModalOpen(false);
  };

  // Handle create race
  const handleCreateRace = async (data: {
    name: string;
    description?: string;
    bonuses?: Record<string, number>;
    traits?: string[];
    languages?: string[];
    speed?: number;
    size?: string;
  }) => {
    await createRace(data);
    setCreateModalOpen(false);
  };

  // Handle create class
  const handleCreateClass = async (data: {
    name: string;
    description?: string;
    hit_die?: string;
    primary_ability?: string[];
    saving_throws?: string[];
    armor_proficiencies?: string[];
    weapon_proficiencies?: string[];
    skill_choices?: number;
    available_skills?: string[];
  }) => {
    await createClass(data);
    setCreateModalOpen(false);
  };

  // Handle create faction
  const handleCreateFaction = async (data: {
    name: string;
    description?: string;
    type?: string;
    alignment?: string;
    goals?: string;
    leader?: string;
    headquarters?: string;
  }) => {
    await createFaction(data);
    setCreateModalOpen(false);
  };

  // Handle create monster
  const handleCreateMonster = async (data: {
    name: string;
    description?: string;
    size?: string;
    type?: string;
    alignment?: string;
    armor_class?: number;
    hit_points?: number;
    speed?: number;
    challenge_rating?: string;
  }) => {
    await createMonster(data);
    setCreateModalOpen(false);
  };

  // Handle create item
  const handleCreateItem = async (data: {
    name: string;
    type: string;
    description?: string;
    rarity?: string;
    requires_attunement?: boolean;
  }) => {
    await createItem(data);
    setCreateModalOpen(false);
  };

  // Handle create spell
  const handleCreateSpell = async (data: {
    name: string;
    description?: string;
    level?: number;
    school?: string;
    casting_time?: string;
    range?: string;
    duration?: string;
  }) => {
    await createSpell(data);
    setCreateModalOpen(false);
  };

  // Handle create feat
  const handleCreateFeat = async (data: {
    name: string;
    description?: string;
    prerequisite?: string;
  }) => {
    await createFeat(data);
    setCreateModalOpen(false);
  };

  // Handle create action
  const handleCreate = () => {
    setCreateModalOpen(true);
  };

  // Handle clicking on a world card
  const handleWorldClick = (worldId: string) => {
    router.push(`/app/workshop/worlds/${worldId}`);
  };

  // Check if current tab is implemented
  const isTabImplemented = IMPLEMENTED_TABS.includes(activeTab);

  // Get entity type for card display
  const getEntityType = ():
    | "world"
    | "race"
    | "class"
    | "faction"
    | "monster"
    | "item"
    | "spell"
    | "feat" => {
    if (activeTab === "worlds") return "world";
    if (activeTab === "races") return "race";
    if (activeTab === "classes") return "class";
    if (activeTab === "factions") return "faction";
    if (activeTab === "monsters") return "monster";
    if (activeTab === "items") return "item";
    if (activeTab === "spells") return "spell";
    if (activeTab === "feats") return "feat";
    return "world";
  };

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
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          onCreate={handleCreate}
        />
      </div>

      {/* Coming Soon for non-implemented tabs */}
      {!isTabImplemented && (
        <div className="px-6">
          <div className="text-center py-16 bg-surface rounded-xl border border-border">
            <p className="text-foreground-muted mb-2">
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} content
              is coming soon
            </p>
            <p className="text-sm text-foreground-subtle">
              This feature is currently in development.
            </p>
          </div>
        </div>
      )}

      {/* Error State - only for implemented tabs */}
      {isTabImplemented && error && (
        <div className="px-6">
          <div className="bg-destructive/10 text-destructive rounded-lg p-4">
            <p>
              Failed to load {activeTab}: {error}
            </p>
            <button
              onClick={refetch}
              className="text-sm underline mt-2 hover:no-underline"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Loading State - only for implemented tabs */}
      {isTabImplemented && loading && (
        <div className="flex items-center justify-center py-16">
          <Spinner size="lg" />
        </div>
      )}

      {/* Entity Grid - only for implemented tabs */}
      {isTabImplemented && !loading && !error && (
        <div className="px-6">
          {filteredData.length === 0 ? (
            <div className="text-center py-16">
              {searchQuery ? (
                <p className="text-foreground-muted mb-4">
                  No {activeTab} match your search.
                </p>
              ) : (
                <>
                  <p className="text-foreground-muted mb-4">
                    You haven&apos;t created any {activeTab} yet.
                  </p>
                  <button
                    onClick={handleCreate}
                    className="text-primary hover:underline"
                  >
                    Create your first {activeTab.slice(0, -1)}
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredData.map(
                (
                  item:
                    | WorkshopWorld
                    | BaseCharacter
                    | BaseRace
                    | BaseClass
                    | BaseFaction
                    | BaseMonster
                    | BaseItem
                    | BaseSpell
                    | BaseFeat,
                ) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      if (activeTab === "worlds") {
                        handleWorldClick(item.id);
                      }
                    }}
                    className={activeTab === "worlds" ? "cursor-pointer" : ""}
                  >
                    <EntityCard
                      id={item.id}
                      type={getEntityType()}
                      title={item.name}
                      description={item.description || undefined}
                      theme={
                        activeTab === "worlds"
                          ? "theme" in item
                            ? item.theme
                            : undefined
                          : undefined
                      }
                      image={
                        "image" in item ? item.image || undefined : undefined
                      }
                      lastUpdated={formatRelativeTime(item.updated_at)}
                    />
                  </div>
                ),
              )}
            </div>
          )}
        </div>
      )}

      {/* Create Modals */}
      <CreateWorldModal
        open={createModalOpen && activeTab === "worlds"}
        onOpenChange={setCreateModalOpen}
        onSubmit={handleCreateWorld}
      />

      <CreateCharacterModal
        open={createModalOpen && activeTab === "characters"}
        onOpenChange={setCreateModalOpen}
        onSubmit={handleCreateCharacter}
      />

      <CreateRaceModal
        open={createModalOpen && activeTab === "races"}
        onOpenChange={setCreateModalOpen}
        onSubmit={handleCreateRace}
      />

      <CreateClassModal
        open={createModalOpen && activeTab === "classes"}
        onOpenChange={setCreateModalOpen}
        onSubmit={handleCreateClass}
      />

      <CreateFactionModal
        open={createModalOpen && activeTab === "factions"}
        onOpenChange={setCreateModalOpen}
        onSubmit={handleCreateFaction}
      />

      <CreateMonsterModal
        open={createModalOpen && activeTab === "monsters"}
        onOpenChange={setCreateModalOpen}
        onSubmit={handleCreateMonster}
      />

      <CreateItemModal
        open={createModalOpen && activeTab === "items"}
        onOpenChange={setCreateModalOpen}
        onSubmit={handleCreateItem}
      />

      <CreateSpellModal
        open={createModalOpen && activeTab === "spells"}
        onOpenChange={setCreateModalOpen}
        onSubmit={handleCreateSpell}
      />

      <CreateFeatModal
        open={createModalOpen && activeTab === "feats"}
        onOpenChange={setCreateModalOpen}
        onSubmit={handleCreateFeat}
      />
    </div>
  );
}

// Helper function to format relative time
function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? "s" : ""} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  return date.toLocaleDateString();
}
