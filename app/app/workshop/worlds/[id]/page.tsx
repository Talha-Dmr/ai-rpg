"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  useWorkshopWorld,
  useWorldStats,
  useWorkshopCharacters,
  useWorkshopAreas,
  useWorkshopPages,
  useWorkshopQuests,
  useWorkshopRaces,
  useWorkshopClasses,
  useWorkshopFactions,
  useWorkshopMonsters,
  useWorkshopItems,
  useWorkshopSpells,
  useWorkshopFeats,
} from "@/hooks/use-api";
import { CreateCharacterModal } from "@/components/app/workshop/create-character-modal";
import { CreateAreaModal } from "@/components/app/workshop/create-area-modal";
import { CreatePageModal } from "@/components/app/workshop/create-page-modal";
import { CreateQuestModal } from "@/components/app/workshop/create-quest-modal";
import { CreateRaceModal } from "@/components/app/workshop/create-race-modal";
import { CreateClassModal } from "@/components/app/workshop/create-class-modal";
import { CreateFactionModal } from "@/components/app/workshop/create-faction-modal";
import { CreateMonsterModal } from "@/components/app/workshop/create-monster-modal";
import { CreateItemModal } from "@/components/app/workshop/create-item-modal";
import { CreateSpellModal } from "@/components/app/workshop/create-spell-modal";
import { CreateFeatModal } from "@/components/app/workshop/create-feat-modal";
import {
  Settings,
  Users,
  MapPin,
  BookOpen,
  Target,
  Plus,
  User,
  Shield,
  Flag,
  Skull,
  Package,
  Sparkles,
  Star,
} from "lucide-react";

type ContentTab =
  | "characters"
  | "areas"
  | "lore"
  | "quests"
  | "races"
  | "classes"
  | "factions"
  | "monsters"
  | "items"
  | "spells"
  | "feats";

const tabIcons: Record<ContentTab, React.ReactNode> = {
  characters: <Users className="h-4 w-4 mr-2" />,
  areas: <MapPin className="h-4 w-4 mr-2" />,
  lore: <BookOpen className="h-4 w-4 mr-2" />,
  quests: <Target className="h-4 w-4 mr-2" />,
  races: <User className="h-4 w-4 mr-2" />,
  classes: <Shield className="h-4 w-4 mr-2" />,
  factions: <Flag className="h-4 w-4 mr-2" />,
  monsters: <Skull className="h-4 w-4 mr-2" />,
  items: <Package className="h-4 w-4 mr-2" />,
  spells: <Sparkles className="h-4 w-4 mr-2" />,
  feats: <Star className="h-4 w-4 mr-2" />,
};

export default function WorldEditorPage() {
  const params = useParams();
  const router = useRouter();
  const worldId = params.id as string;

  const [activeTab, setActiveTab] = React.useState<ContentTab>("characters");
  const [createModal, setCreateModal] = React.useState<ContentTab | null>(null);

  const {
    world,
    loading: worldLoading,
    error: worldError,
  } = useWorkshopWorld(worldId);
  const { stats, loading: statsLoading } = useWorldStats(worldId);
  const {
    characters,
    loading: charsLoading,
    createCharacter,
    refetch: refetchChars,
  } = useWorkshopCharacters(worldId);
  const {
    areas,
    loading: areasLoading,
    createArea,
    refetch: refetchAreas,
  } = useWorkshopAreas(worldId);
  const {
    pages,
    loading: pagesLoading,
    createPage,
    refetch: refetchPages,
  } = useWorkshopPages(worldId);
  const {
    quests,
    loading: questsLoading,
    createQuest,
    refetch: refetchQuests,
  } = useWorkshopQuests(worldId);
  const {
    races,
    loading: racesLoading,
    createRace,
    refetch: refetchRaces,
  } = useWorkshopRaces(worldId);
  const {
    classes,
    loading: classesLoading,
    createClass,
    refetch: refetchClasses,
  } = useWorkshopClasses(worldId);
  const {
    factions,
    loading: factionsLoading,
    createFaction,
    refetch: refetchFactions,
  } = useWorkshopFactions(worldId);
  const {
    monsters,
    loading: monstersLoading,
    createMonster,
    refetch: refetchMonsters,
  } = useWorkshopMonsters(worldId);
  const {
    items,
    loading: itemsLoading,
    createItem,
    refetch: refetchItems,
  } = useWorkshopItems(worldId);
  const {
    spells,
    loading: spellsLoading,
    createSpell,
    refetch: refetchSpells,
  } = useWorkshopSpells(worldId);
  const {
    feats,
    loading: featsLoading,
    createFeat,
    refetch: refetchFeats,
  } = useWorkshopFeats(worldId);

  const isLoading = worldLoading || statsLoading;

  // Handle create actions
  const handleCreateCharacter = async (data: {
    name: string;
    race?: string;
    class?: string;
    level?: number;
    description?: string;
  }) => {
    await createCharacter({
      name: data.name,
      race: data.race,
      class: data.class,
      level: data.level,
      brief_description: data.description,
    });
    setCreateModal(null);
    refetchChars();
  };

  const handleCreateArea = async (data: {
    name: string;
    type?: string;
    description?: string;
  }) => {
    await createArea(data);
    setCreateModal(null);
    refetchAreas();
  };

  const handleCreatePage = async (data: {
    title: string;
    category?: string;
    content?: string;
  }) => {
    await createPage(data);
    setCreateModal(null);
    refetchPages();
  };

  const handleCreateQuest = async (data: {
    title: string;
    description?: string;
    is_main?: boolean;
    min_level?: number;
  }) => {
    await createQuest(data);
    setCreateModal(null);
    refetchQuests();
  };

  const handleCreateRace = async (data: {
    name: string;
    description?: string;
    size?: string;
    speed?: number;
  }) => {
    await createRace(data);
    setCreateModal(null);
    refetchRaces();
  };

  const handleCreateClass = async (data: {
    name: string;
    description?: string;
    hit_die?: string;
  }) => {
    await createClass(data);
    setCreateModal(null);
    refetchClasses();
  };

  const handleCreateFaction = async (data: {
    name: string;
    description?: string;
    type?: string;
    leader?: string;
  }) => {
    await createFaction(data);
    setCreateModal(null);
    refetchFactions();
  };

  const handleCreateMonster = async (data: {
    name: string;
    description?: string;
    size?: string;
    type?: string;
    challenge_rating?: string;
  }) => {
    await createMonster(data);
    setCreateModal(null);
    refetchMonsters();
  };

  const handleCreateItem = async (data: {
    name: string;
    type: string;
    description?: string;
    rarity?: string;
  }) => {
    await createItem(data);
    setCreateModal(null);
    refetchItems();
  };

  const handleCreateSpell = async (data: {
    name: string;
    description?: string;
    level?: number;
    school?: string;
  }) => {
    await createSpell(data);
    setCreateModal(null);
    refetchSpells();
  };

  const handleCreateFeat = async (data: {
    name: string;
    description?: string;
    prerequisite?: string;
  }) => {
    await createFeat(data);
    setCreateModal(null);
    refetchFeats();
  };

  const getTabLabel = (tab: ContentTab): string => {
    if (tab === "lore") return "Page";
    return tab.slice(0, -1);
  };

  if (worldError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">{worldError}</p>
          <Button
            variant="outline"
            onClick={() => router.push("/app/workshop")}
          >
            Back to Workshop
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading || !world) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="border-b border-border bg-surface">
        <div className="px-6 py-4">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-foreground-muted mb-4">
            <Link
              href="/app/workshop"
              className="hover:text-foreground transition-colors"
            >
              Workshop
            </Link>
            <span>/</span>
            <span className="text-foreground">{world.name}</span>
          </div>

          {/* World Info */}
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              {/* Cover Image */}
              <div className="w-20 h-20 rounded-lg bg-secondary overflow-hidden flex-shrink-0">
                {world.cover_image || world.image ? (
                  <img
                    src={world.cover_image || world.image || ""}
                    alt={world.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-purple-500/20 text-purple-400 text-2xl font-bold">
                    {world.name.charAt(0)}
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold text-foreground">
                    {world.name}
                  </h1>
                  {world.is_public && <Badge variant="secondary">Public</Badge>}
                </div>
                {world.description && (
                  <p className="text-foreground-muted mt-1 max-w-2xl">
                    {world.description}
                  </p>
                )}
                <div className="flex items-center gap-4 mt-2 text-sm text-foreground-subtle">
                  <Badge variant="outline">{world.theme}</Badge>
                  <span>
                    Updated {new Date(world.updated_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={<Settings className="h-4 w-4" />}
              >
                Settings
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      {stats && (
        <div className="border-b border-border bg-surface/50">
          <div className="px-6 py-3 flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-foreground-muted" />
              <span className="text-foreground-muted">Characters:</span>
              <span className="font-medium">{stats.characters}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-foreground-muted" />
              <span className="text-foreground-muted">Areas:</span>
              <span className="font-medium">{stats.areas}</span>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-foreground-muted" />
              <span className="text-foreground-muted">Lore:</span>
              <span className="font-medium">{stats.pages}</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-foreground-muted" />
              <span className="text-foreground-muted">Quests:</span>
              <span className="font-medium">{stats.quests}</span>
            </div>
          </div>
        </div>
      )}

      {/* Content Tabs */}
      <div className="px-6 py-4">
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as ContentTab)}
        >
          <div className="flex items-center justify-between mb-4">
            <TabsList>
              <TabsTrigger value="characters">
                {tabIcons.characters}
                Characters
              </TabsTrigger>
              <TabsTrigger value="areas">
                {tabIcons.areas}
                Areas
              </TabsTrigger>
              <TabsTrigger value="lore">
                {tabIcons.lore}
                Lore
              </TabsTrigger>
              <TabsTrigger value="quests">
                {tabIcons.quests}
                Quests
              </TabsTrigger>
              <TabsTrigger value="races">
                {tabIcons.races}
                Races
              </TabsTrigger>
              <TabsTrigger value="classes">
                {tabIcons.classes}
                Classes
              </TabsTrigger>
              <TabsTrigger value="factions">
                {tabIcons.factions}
                Factions
              </TabsTrigger>
              <TabsTrigger value="monsters">
                {tabIcons.monsters}
                Monsters
              </TabsTrigger>
              <TabsTrigger value="items">
                {tabIcons.items}
                Items
              </TabsTrigger>
              <TabsTrigger value="spells">
                {tabIcons.spells}
                Spells
              </TabsTrigger>
              <TabsTrigger value="feats">
                {tabIcons.feats}
                Feats
              </TabsTrigger>
            </TabsList>

            <Button
              size="sm"
              icon={<Plus className="h-4 w-4" />}
              onClick={() => setCreateModal(activeTab)}
            >
              Add {getTabLabel(activeTab)}
            </Button>
          </div>

          {/* Characters Tab */}
          <TabsContent value="characters">
            {charsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Spinner />
              </div>
            ) : characters.length === 0 ? (
              <EmptyState
                icon={<Users className="h-8 w-8" />}
                title="No characters yet"
                description="Add characters to populate your world with NPCs, heroes, and villains."
                actionLabel="Add Character"
                onAction={() => setCreateModal("characters")}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {characters.map((char) => (
                  <ContentCard
                    key={char.id}
                    title={char.name}
                    subtitle={`${char.race || "Unknown"} ${char.class || ""} - Level ${char.level}`}
                    description={char.brief_description}
                    image={char.image}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Areas Tab */}
          <TabsContent value="areas">
            {areasLoading ? (
              <div className="flex items-center justify-center py-8">
                <Spinner />
              </div>
            ) : areas.length === 0 ? (
              <EmptyState
                icon={<MapPin className="h-8 w-8" />}
                title="No areas yet"
                description="Create locations, regions, and points of interest for your world."
                actionLabel="Add Area"
                onAction={() => setCreateModal("areas")}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {areas.map((area) => (
                  <ContentCard
                    key={area.id}
                    title={area.name}
                    subtitle={area.type}
                    description={area.description}
                    image={area.image}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Lore Tab */}
          <TabsContent value="lore">
            {pagesLoading ? (
              <div className="flex items-center justify-center py-8">
                <Spinner />
              </div>
            ) : pages.length === 0 ? (
              <EmptyState
                icon={<BookOpen className="h-8 w-8" />}
                title="No lore pages yet"
                description="Document your world's history, cultures, magic systems, and more."
                actionLabel="Add Lore Page"
                onAction={() => setCreateModal("lore")}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pages.map((page) => (
                  <ContentCard
                    key={page.id}
                    title={page.title}
                    subtitle={page.category}
                    description={
                      page.content ? page.content.slice(0, 150) + "..." : null
                    }
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Quests Tab */}
          <TabsContent value="quests">
            {questsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Spinner />
              </div>
            ) : quests.length === 0 ? (
              <EmptyState
                icon={<Target className="h-8 w-8" />}
                title="No quests yet"
                description="Create quest templates for adventures in your world."
                actionLabel="Add Quest"
                onAction={() => setCreateModal("quests")}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {quests.map((quest) => (
                  <ContentCard
                    key={quest.id}
                    title={quest.title}
                    subtitle={quest.is_main ? "Main Quest" : "Side Quest"}
                    description={quest.description}
                    badge={quest.is_main ? "Main" : undefined}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Races Tab */}
          <TabsContent value="races">
            {racesLoading ? (
              <div className="flex items-center justify-center py-8">
                <Spinner />
              </div>
            ) : races.length === 0 ? (
              <EmptyState
                icon={<User className="h-8 w-8" />}
                title="No races yet"
                description="Create playable races with unique traits and abilities."
                actionLabel="Add Race"
                onAction={() => setCreateModal("races")}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {races.map((race) => (
                  <ContentCard
                    key={race.id}
                    title={race.name}
                    subtitle={`${race.size} - Speed ${race.speed}ft`}
                    description={race.description}
                    image={race.image}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Classes Tab */}
          <TabsContent value="classes">
            {classesLoading ? (
              <div className="flex items-center justify-center py-8">
                <Spinner />
              </div>
            ) : classes.length === 0 ? (
              <EmptyState
                icon={<Shield className="h-8 w-8" />}
                title="No classes yet"
                description="Create character classes with unique abilities and features."
                actionLabel="Add Class"
                onAction={() => setCreateModal("classes")}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {classes.map((cls) => (
                  <ContentCard
                    key={cls.id}
                    title={cls.name}
                    subtitle={`Hit Die: ${cls.hit_die}`}
                    description={cls.description}
                    image={cls.image}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Factions Tab */}
          <TabsContent value="factions">
            {factionsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Spinner />
              </div>
            ) : factions.length === 0 ? (
              <EmptyState
                icon={<Flag className="h-8 w-8" />}
                title="No factions yet"
                description="Create organizations, guilds, religions, and political groups."
                actionLabel="Add Faction"
                onAction={() => setCreateModal("factions")}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {factions.map((faction) => (
                  <ContentCard
                    key={faction.id}
                    title={faction.name}
                    subtitle={faction.type}
                    description={faction.description}
                    image={faction.image}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Monsters Tab */}
          <TabsContent value="monsters">
            {monstersLoading ? (
              <div className="flex items-center justify-center py-8">
                <Spinner />
              </div>
            ) : monsters.length === 0 ? (
              <EmptyState
                icon={<Skull className="h-8 w-8" />}
                title="No monsters yet"
                description="Create monsters, enemies, and creatures for your world."
                actionLabel="Add Monster"
                onAction={() => setCreateModal("monsters")}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {monsters.map((monster) => (
                  <ContentCard
                    key={monster.id}
                    title={monster.name}
                    subtitle={`${monster.size} ${monster.type} - CR ${monster.challenge_rating}`}
                    description={monster.description}
                    image={monster.image}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Items Tab */}
          <TabsContent value="items">
            {itemsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Spinner />
              </div>
            ) : items.length === 0 ? (
              <EmptyState
                icon={<Package className="h-8 w-8" />}
                title="No items yet"
                description="Create weapons, armor, potions, and magical items."
                actionLabel="Add Item"
                onAction={() => setCreateModal("items")}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((item) => (
                  <ContentCard
                    key={item.id}
                    title={item.name}
                    subtitle={`${item.rarity} ${item.type}`}
                    description={item.description}
                    image={item.image}
                    badge={item.rarity}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Spells Tab */}
          <TabsContent value="spells">
            {spellsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Spinner />
              </div>
            ) : spells.length === 0 ? (
              <EmptyState
                icon={<Sparkles className="h-8 w-8" />}
                title="No spells yet"
                description="Create spells of all levels and schools of magic."
                actionLabel="Add Spell"
                onAction={() => setCreateModal("spells")}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {spells.map((spell) => (
                  <ContentCard
                    key={spell.id}
                    title={spell.name}
                    subtitle={`${spell.level === 0 ? "Cantrip" : `Level ${spell.level}`} ${spell.school}`}
                    description={spell.description}
                    badge={spell.concentration ? "Concentration" : undefined}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Feats Tab */}
          <TabsContent value="feats">
            {featsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Spinner />
              </div>
            ) : feats.length === 0 ? (
              <EmptyState
                icon={<Star className="h-8 w-8" />}
                title="No feats yet"
                description="Create feats and special abilities for characters."
                actionLabel="Add Feat"
                onAction={() => setCreateModal("feats")}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {feats.map((feat) => (
                  <ContentCard
                    key={feat.id}
                    title={feat.name}
                    subtitle={feat.prerequisite || "No prerequisite"}
                    description={feat.description}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Modals */}
      <CreateCharacterModal
        open={createModal === "characters"}
        onOpenChange={(open) => setCreateModal(open ? "characters" : null)}
        onSubmit={handleCreateCharacter}
      />

      <CreateAreaModal
        open={createModal === "areas"}
        onOpenChange={(open) => setCreateModal(open ? "areas" : null)}
        onSubmit={handleCreateArea}
      />

      <CreatePageModal
        open={createModal === "lore"}
        onOpenChange={(open) => setCreateModal(open ? "lore" : null)}
        onSubmit={handleCreatePage}
      />

      <CreateQuestModal
        open={createModal === "quests"}
        onOpenChange={(open) => setCreateModal(open ? "quests" : null)}
        onSubmit={handleCreateQuest}
      />

      <CreateRaceModal
        open={createModal === "races"}
        onOpenChange={(open) => setCreateModal(open ? "races" : null)}
        onSubmit={handleCreateRace}
      />

      <CreateClassModal
        open={createModal === "classes"}
        onOpenChange={(open) => setCreateModal(open ? "classes" : null)}
        onSubmit={handleCreateClass}
      />

      <CreateFactionModal
        open={createModal === "factions"}
        onOpenChange={(open) => setCreateModal(open ? "factions" : null)}
        onSubmit={handleCreateFaction}
      />

      <CreateMonsterModal
        open={createModal === "monsters"}
        onOpenChange={(open) => setCreateModal(open ? "monsters" : null)}
        onSubmit={handleCreateMonster}
      />

      <CreateItemModal
        open={createModal === "items"}
        onOpenChange={(open) => setCreateModal(open ? "items" : null)}
        onSubmit={handleCreateItem}
      />

      <CreateSpellModal
        open={createModal === "spells"}
        onOpenChange={(open) => setCreateModal(open ? "spells" : null)}
        onSubmit={handleCreateSpell}
      />

      <CreateFeatModal
        open={createModal === "feats"}
        onOpenChange={(open) => setCreateModal(open ? "feats" : null)}
        onSubmit={handleCreateFeat}
      />
    </div>
  );
}

// Empty State Component
interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}

function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="text-center py-12">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-secondary text-foreground-muted mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-medium text-foreground mb-2">{title}</h3>
      <p className="text-foreground-muted mb-4 max-w-md mx-auto">
        {description}
      </p>
      <Button onClick={onAction} icon={<Plus className="h-4 w-4" />}>
        {actionLabel}
      </Button>
    </div>
  );
}

// Content Card Component
interface ContentCardProps {
  title: string;
  subtitle?: string | null;
  description?: string | null;
  image?: string | null;
  badge?: string;
}

function ContentCard({
  title,
  subtitle,
  description,
  image,
  badge,
}: ContentCardProps) {
  return (
    <Card hover className="overflow-hidden">
      <div className="flex gap-4 p-4">
        {/* Image */}
        <div className="w-16 h-16 rounded-lg bg-secondary overflow-hidden flex-shrink-0">
          {image ? (
            <img
              src={image}
              alt={title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-foreground-muted text-xl font-bold">
              {title.charAt(0)}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-medium text-foreground line-clamp-1">
                {title}
              </h4>
              {subtitle && (
                <p className="text-sm text-foreground-muted">{subtitle}</p>
              )}
            </div>
            {badge && (
              <Badge variant="secondary" className="flex-shrink-0">
                {badge}
              </Badge>
            )}
          </div>
          {description && (
            <p className="text-sm text-foreground-muted mt-1 line-clamp-2">
              {description}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
