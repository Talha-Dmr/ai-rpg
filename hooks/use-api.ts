"use client";

import * as React from "react";
import {
  api,
  BaseCharacter,
  BaseClass,
  BaseFaction,
  BaseFeat,
  BaseItem,
  BaseMonster,
  BaseRace,
  BaseSpell,
  Campaign,
  Character,
  Combatant,
  CreateAreaRequest,
  CreateCharacterRequest,
  CreateClassRequest,
  CreateFactionRequest,
  CreateFeatRequest,
  CreateItemRequest,
  CreateMonsterRequest,
  CreatePageRequest,
  CreateQuestRequest,
  CreateRaceRequest,
  CreateSpellRequest,
  CreateWorldRequest,
  Encounter,
  EncounterStartResult,
  EndTurnRequest,
  GeneratedImage,
  GeneratedImageResponse,
  ImageGenerationMode,
  ImageGenerationRequest,
  CustomImageGenerationRequest,
  BackgroundRemovalRequest,
  JoinCampaignResult,
  LobbyResponse,
  Notification,
  NPCTurnResult,
  Profile,
  ProfileUpdate,
  RegenerateInviteResult,
  RunNPCTurnRequest,
  SelectCharacterResult,
  StartEncounterRequest,
  TemplateWorld,
  TemplateWorldListItem,
  UpdateAreaRequest,
  UpdateCharacterRequest,
  UpdateClassRequest,
  UpdateFactionRequest,
  UpdateFeatRequest,
  UpdateItemRequest,
  UpdateMonsterRequest,
  UpdatePageRequest,
  UpdateQuestRequest,
  UpdateRaceRequest,
  UpdateSpellRequest,
  UpdateWorldRequest,
  UserCampaignMembership,
  UserCredits,
  WorkshopArea,
  WorkshopCharacter,
  WorkshopClass,
  WorkshopFaction,
  WorkshopFeat,
  WorkshopItem,
  WorkshopMonster,
  WorkshopPage,
  WorkshopQuest,
  WorkshopRace,
  WorkshopSpell,
  WorkshopWorld,
  WorldContent,
  WorldListParams,
  WorldStats,
  Workspace,
} from "@/lib/api-client";

// Hook for fetching user's workspaces
export function useWorkspaces() {
  const [workspaces, setWorkspaces] = React.useState<Workspace[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    api
      .listWorkspaces()
      .then(setWorkspaces)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const createWorkspace = async (data: { name: string; slug: string }) => {
    const workspace = await api.createWorkspace(data);
    setWorkspaces((prev) => [...prev, workspace]);
    return workspace;
  };

  return {
    workspaces,
    loading,
    error,
    createWorkspace,
    refetch: () => setLoading(true),
  };
}

// Hook for fetching campaigns in a workspace
export function useCampaigns(workspaceId: string | null) {
  const [campaigns, setCampaigns] = React.useState<Campaign[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!workspaceId) {
      setCampaigns([]);
      return;
    }

    setLoading(true);
    api
      .listCampaigns(workspaceId)
      .then(setCampaigns)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [workspaceId]);

  const createCampaign = async (data: {
    name: string;
    description?: string;
  }) => {
    if (!workspaceId) return null;
    const campaign = await api.createCampaign({
      ...data,
      workspace_id: workspaceId,
    });
    setCampaigns((prev) => [...prev, campaign]);
    return campaign;
  };

  const deleteCampaign = async (id: string) => {
    await api.deleteCampaign(id);
    setCampaigns((prev) => prev.filter((c) => c.id !== id));
  };

  return { campaigns, loading, error, createCampaign, deleteCampaign };
}

// Hook for fetching characters in a campaign
export function useCharacters(campaignId: string | null) {
  const [characters, setCharacters] = React.useState<Character[]>([]);
  const [loading, setLoading] = React.useState(true); // Start with loading=true
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!campaignId) {
      setCharacters([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    api
      .listCharacters(campaignId)
      .then((data) => {
        console.log("Characters fetched:", data);
        setCharacters(data);
      })
      .catch((err) => {
        console.error("Characters fetch error:", err);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [campaignId]);

  const refetch = React.useCallback(() => {
    if (!campaignId) return;
    setLoading(true);
    api
      .listCharacters(campaignId)
      .then(setCharacters)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [campaignId]);

  return { characters, loading, error, refetch };
}

// Hook for fetching public worlds with search/filter
export function useWorlds(params?: WorldListParams) {
  const [worlds, setWorlds] = React.useState<TemplateWorldListItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Serialize params for dependency array
  const paramsKey = JSON.stringify(params);

  React.useEffect(() => {
    setLoading(true);
    setError(null);

    const parsedParams = paramsKey ? JSON.parse(paramsKey) : undefined;

    api
      .listWorlds(parsedParams)
      .then(setWorlds)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [paramsKey]);

  const refetch = React.useCallback(() => {
    setLoading(true);
    setError(null);
    const parsedParams = paramsKey ? JSON.parse(paramsKey) : undefined;
    api
      .listWorlds(parsedParams)
      .then(setWorlds)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [paramsKey]);

  return { worlds, loading, error, refetch };
}

// Hook for fetching a single world by ID
export function useWorld(id: string | null) {
  const [world, setWorld] = React.useState<TemplateWorld | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!id) {
      setWorld(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    api
      .getWorld(id)
      .then(setWorld)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const refetch = React.useCallback(() => {
    if (!id) return;
    setLoading(true);
    api
      .getWorld(id)
      .then(setWorld)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  return { world, loading, error, refetch };
}

// Hook for fetching world content (characters, quests, areas, lore)
export function useWorldContent(worldId: string | null) {
  const [content, setContent] = React.useState<WorldContent | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!worldId) {
      setContent(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    api
      .getWorldContent(worldId)
      .then(setContent)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [worldId]);

  return { content, loading, error };
}

// Hook for fetching available world themes
export function useWorldThemes() {
  const [themes, setThemes] = React.useState<string[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    api
      .listWorldThemes()
      .then(setThemes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return { themes, loading, error };
}

// ============================================================================
// Workshop Hooks
// ============================================================================

// Hook for fetching user's workshop worlds
export function useMyWorlds() {
  const [worlds, setWorlds] = React.useState<WorkshopWorld[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchWorlds = React.useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .listMyWorlds()
      .then(setWorlds)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    fetchWorlds();
  }, [fetchWorlds]);

  const createWorld = async (data: CreateWorldRequest) => {
    const world = await api.createWorld(data);
    setWorlds((prev) => [world, ...prev]);
    return world;
  };

  const updateWorld = async (id: string, data: UpdateWorldRequest) => {
    const world = await api.updateWorld(id, data);
    setWorlds((prev) => prev.map((w) => (w.id === id ? world : w)));
    return world;
  };

  const deleteWorld = async (id: string) => {
    await api.deleteWorld(id);
    setWorlds((prev) => prev.filter((w) => w.id !== id));
  };

  return {
    worlds,
    loading,
    error,
    createWorld,
    updateWorld,
    deleteWorld,
    refetch: fetchWorlds,
  };
}

// Hook for fetching a single workshop world
export function useWorkshopWorld(id: string | null) {
  const [world, setWorld] = React.useState<WorkshopWorld | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchWorld = React.useCallback(() => {
    if (!id) {
      setWorld(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    api
      .getWorkshopWorld(id)
      .then(setWorld)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  React.useEffect(() => {
    fetchWorld();
  }, [fetchWorld]);

  return { world, loading, error, refetch: fetchWorld };
}

// Hook for world stats
export function useWorldStats(worldId: string | null) {
  const [stats, setStats] = React.useState<WorldStats | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!worldId) {
      setStats(null);
      return;
    }

    setLoading(true);
    api
      .getWorldStats(worldId)
      .then(setStats)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [worldId]);

  return { stats, loading, error };
}

// Hook for workshop characters
export function useWorkshopCharacters(worldId: string | null) {
  const [characters, setCharacters] = React.useState<WorkshopCharacter[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchCharacters = React.useCallback(() => {
    if (!worldId) {
      setCharacters([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    api
      .listWorldCharacters(worldId)
      .then(setCharacters)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [worldId]);

  React.useEffect(() => {
    fetchCharacters();
  }, [fetchCharacters]);

  const createCharacter = async (data: CreateCharacterRequest) => {
    if (!worldId) return null;
    const character = await api.createWorldCharacter(worldId, data);
    setCharacters((prev) => [...prev, character]);
    return character;
  };

  const updateCharacter = async (id: string, data: UpdateCharacterRequest) => {
    const character = await api.updateWorkshopCharacter(id, data);
    setCharacters((prev) => prev.map((c) => (c.id === id ? character : c)));
    return character;
  };

  const deleteCharacter = async (id: string) => {
    await api.deleteWorkshopCharacter(id);
    setCharacters((prev) => prev.filter((c) => c.id !== id));
  };

  return {
    characters,
    loading,
    error,
    createCharacter,
    updateCharacter,
    deleteCharacter,
    refetch: fetchCharacters,
  };
}

// Hook for workshop areas
export function useWorkshopAreas(worldId: string | null) {
  const [areas, setAreas] = React.useState<WorkshopArea[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchAreas = React.useCallback(() => {
    if (!worldId) {
      setAreas([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    api
      .listWorldAreas(worldId)
      .then(setAreas)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [worldId]);

  React.useEffect(() => {
    fetchAreas();
  }, [fetchAreas]);

  const createArea = async (data: CreateAreaRequest) => {
    if (!worldId) return null;
    const area = await api.createWorldArea(worldId, data);
    setAreas((prev) => [...prev, area]);
    return area;
  };

  const updateArea = async (id: string, data: UpdateAreaRequest) => {
    const area = await api.updateWorkshopArea(id, data);
    setAreas((prev) => prev.map((a) => (a.id === id ? area : a)));
    return area;
  };

  const deleteArea = async (id: string) => {
    await api.deleteWorkshopArea(id);
    setAreas((prev) => prev.filter((a) => a.id !== id));
  };

  return {
    areas,
    loading,
    error,
    createArea,
    updateArea,
    deleteArea,
    refetch: fetchAreas,
  };
}

// Hook for workshop pages (lore)
export function useWorkshopPages(worldId: string | null) {
  const [pages, setPages] = React.useState<WorkshopPage[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchPages = React.useCallback(() => {
    if (!worldId) {
      setPages([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    api
      .listWorldPages(worldId)
      .then(setPages)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [worldId]);

  React.useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  const createPage = async (data: CreatePageRequest) => {
    if (!worldId) return null;
    const page = await api.createWorldPage(worldId, data);
    setPages((prev) => [...prev, page]);
    return page;
  };

  const updatePage = async (id: string, data: UpdatePageRequest) => {
    const page = await api.updateWorkshopPage(id, data);
    setPages((prev) => prev.map((p) => (p.id === id ? page : p)));
    return page;
  };

  const deletePage = async (id: string) => {
    await api.deleteWorkshopPage(id);
    setPages((prev) => prev.filter((p) => p.id !== id));
  };

  return {
    pages,
    loading,
    error,
    createPage,
    updatePage,
    deletePage,
    refetch: fetchPages,
  };
}

// Hook for workshop quests
export function useWorkshopQuests(worldId: string | null) {
  const [quests, setQuests] = React.useState<WorkshopQuest[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchQuests = React.useCallback(() => {
    if (!worldId) {
      setQuests([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    api
      .listWorldQuests(worldId)
      .then(setQuests)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [worldId]);

  React.useEffect(() => {
    fetchQuests();
  }, [fetchQuests]);

  const createQuest = async (data: CreateQuestRequest) => {
    if (!worldId) return null;
    const quest = await api.createWorldQuest(worldId, data);
    setQuests((prev) => [...prev, quest]);
    return quest;
  };

  const updateQuest = async (id: string, data: UpdateQuestRequest) => {
    const quest = await api.updateWorkshopQuest(id, data);
    setQuests((prev) => prev.map((q) => (q.id === id ? quest : q)));
    return quest;
  };

  const deleteQuest = async (id: string) => {
    await api.deleteWorkshopQuest(id);
    setQuests((prev) => prev.filter((q) => q.id !== id));
  };

  return {
    quests,
    loading,
    error,
    createQuest,
    updateQuest,
    deleteQuest,
    refetch: fetchQuests,
  };
}

// Hook for workshop races
export function useWorkshopRaces(worldId: string | null) {
  const [races, setRaces] = React.useState<WorkshopRace[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchRaces = React.useCallback(() => {
    if (!worldId) {
      setRaces([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    api
      .listWorldRaces(worldId)
      .then(setRaces)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [worldId]);

  React.useEffect(() => {
    fetchRaces();
  }, [fetchRaces]);

  const createRace = async (data: CreateRaceRequest) => {
    if (!worldId) return null;
    const race = await api.createWorldRace(worldId, data);
    setRaces((prev) => [...prev, race]);
    return race;
  };

  const updateRace = async (id: string, data: UpdateRaceRequest) => {
    const race = await api.updateWorkshopRace(id, data);
    setRaces((prev) => prev.map((r) => (r.id === id ? race : r)));
    return race;
  };

  const deleteRace = async (id: string) => {
    await api.deleteWorkshopRace(id);
    setRaces((prev) => prev.filter((r) => r.id !== id));
  };

  return {
    races,
    loading,
    error,
    createRace,
    updateRace,
    deleteRace,
    refetch: fetchRaces,
  };
}

// Hook for workshop classes
export function useWorkshopClasses(worldId: string | null) {
  const [classes, setClasses] = React.useState<WorkshopClass[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchClasses = React.useCallback(() => {
    if (!worldId) {
      setClasses([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    api
      .listWorldClasses(worldId)
      .then(setClasses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [worldId]);

  React.useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  const createClass = async (data: CreateClassRequest) => {
    if (!worldId) return null;
    const cls = await api.createWorldClass(worldId, data);
    setClasses((prev) => [...prev, cls]);
    return cls;
  };

  const updateClass = async (id: string, data: UpdateClassRequest) => {
    const cls = await api.updateWorkshopClass(id, data);
    setClasses((prev) => prev.map((c) => (c.id === id ? cls : c)));
    return cls;
  };

  const deleteClass = async (id: string) => {
    await api.deleteWorkshopClass(id);
    setClasses((prev) => prev.filter((c) => c.id !== id));
  };

  return {
    classes,
    loading,
    error,
    createClass,
    updateClass,
    deleteClass,
    refetch: fetchClasses,
  };
}

// Hook for workshop factions
export function useWorkshopFactions(worldId: string | null) {
  const [factions, setFactions] = React.useState<WorkshopFaction[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchFactions = React.useCallback(() => {
    if (!worldId) {
      setFactions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    api
      .listWorldFactions(worldId)
      .then(setFactions)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [worldId]);

  React.useEffect(() => {
    fetchFactions();
  }, [fetchFactions]);

  const createFaction = async (data: CreateFactionRequest) => {
    if (!worldId) return null;
    const faction = await api.createWorldFaction(worldId, data);
    setFactions((prev) => [...prev, faction]);
    return faction;
  };

  const updateFaction = async (id: string, data: UpdateFactionRequest) => {
    const faction = await api.updateWorkshopFaction(id, data);
    setFactions((prev) => prev.map((f) => (f.id === id ? faction : f)));
    return faction;
  };

  const deleteFaction = async (id: string) => {
    await api.deleteWorkshopFaction(id);
    setFactions((prev) => prev.filter((f) => f.id !== id));
  };

  return {
    factions,
    loading,
    error,
    createFaction,
    updateFaction,
    deleteFaction,
    refetch: fetchFactions,
  };
}

// Hook for workshop monsters
export function useWorkshopMonsters(worldId: string | null) {
  const [monsters, setMonsters] = React.useState<WorkshopMonster[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchMonsters = React.useCallback(() => {
    if (!worldId) {
      setMonsters([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    api
      .listWorldMonsters(worldId)
      .then(setMonsters)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [worldId]);

  React.useEffect(() => {
    fetchMonsters();
  }, [fetchMonsters]);

  const createMonster = async (data: CreateMonsterRequest) => {
    if (!worldId) return null;
    const monster = await api.createWorldMonster(worldId, data);
    setMonsters((prev) => [...prev, monster]);
    return monster;
  };

  const updateMonster = async (id: string, data: UpdateMonsterRequest) => {
    const monster = await api.updateWorkshopMonster(id, data);
    setMonsters((prev) => prev.map((m) => (m.id === id ? monster : m)));
    return monster;
  };

  const deleteMonster = async (id: string) => {
    await api.deleteWorkshopMonster(id);
    setMonsters((prev) => prev.filter((m) => m.id !== id));
  };

  return {
    monsters,
    loading,
    error,
    createMonster,
    updateMonster,
    deleteMonster,
    refetch: fetchMonsters,
  };
}

// Hook for workshop items
export function useWorkshopItems(worldId: string | null) {
  const [items, setItems] = React.useState<WorkshopItem[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchItems = React.useCallback(() => {
    if (!worldId) {
      setItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    api
      .listWorldItems(worldId)
      .then(setItems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [worldId]);

  React.useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const createItem = async (data: CreateItemRequest) => {
    if (!worldId) return null;
    const item = await api.createWorldItem(worldId, data);
    setItems((prev) => [...prev, item]);
    return item;
  };

  const updateItem = async (id: string, data: UpdateItemRequest) => {
    const item = await api.updateWorkshopItem(id, data);
    setItems((prev) => prev.map((i) => (i.id === id ? item : i)));
    return item;
  };

  const deleteItem = async (id: string) => {
    await api.deleteWorkshopItem(id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  return {
    items,
    loading,
    error,
    createItem,
    updateItem,
    deleteItem,
    refetch: fetchItems,
  };
}

// Hook for workshop spells
export function useWorkshopSpells(worldId: string | null) {
  const [spells, setSpells] = React.useState<WorkshopSpell[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchSpells = React.useCallback(() => {
    if (!worldId) {
      setSpells([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    api
      .listWorldSpells(worldId)
      .then(setSpells)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [worldId]);

  React.useEffect(() => {
    fetchSpells();
  }, [fetchSpells]);

  const createSpell = async (data: CreateSpellRequest) => {
    if (!worldId) return null;
    const spell = await api.createWorldSpell(worldId, data);
    setSpells((prev) => [...prev, spell]);
    return spell;
  };

  const updateSpell = async (id: string, data: UpdateSpellRequest) => {
    const spell = await api.updateWorkshopSpell(id, data);
    setSpells((prev) => prev.map((s) => (s.id === id ? spell : s)));
    return spell;
  };

  const deleteSpell = async (id: string) => {
    await api.deleteWorkshopSpell(id);
    setSpells((prev) => prev.filter((s) => s.id !== id));
  };

  return {
    spells,
    loading,
    error,
    createSpell,
    updateSpell,
    deleteSpell,
    refetch: fetchSpells,
  };
}

// Hook for workshop feats
export function useWorkshopFeats(worldId: string | null) {
  const [feats, setFeats] = React.useState<WorkshopFeat[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchFeats = React.useCallback(() => {
    if (!worldId) {
      setFeats([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    api
      .listWorldFeats(worldId)
      .then(setFeats)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [worldId]);

  React.useEffect(() => {
    fetchFeats();
  }, [fetchFeats]);

  const createFeat = async (data: CreateFeatRequest) => {
    if (!worldId) return null;
    const feat = await api.createWorldFeat(worldId, data);
    setFeats((prev) => [...prev, feat]);
    return feat;
  };

  const updateFeat = async (id: string, data: UpdateFeatRequest) => {
    const feat = await api.updateWorkshopFeat(id, data);
    setFeats((prev) => prev.map((f) => (f.id === id ? feat : f)));
    return feat;
  };

  const deleteFeat = async (id: string) => {
    await api.deleteWorkshopFeat(id);
    setFeats((prev) => prev.filter((f) => f.id !== id));
  };

  return {
    feats,
    loading,
    error,
    createFeat,
    updateFeat,
    deleteFeat,
    refetch: fetchFeats,
  };
}

// Hook for base characters (world-independent)
export function useBaseCharacters() {
  const [characters, setCharacters] = React.useState<BaseCharacter[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchCharacters = React.useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .listBaseCharacters()
      .then(setCharacters)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    fetchCharacters();
  }, [fetchCharacters]);

  const createCharacter = async (data: CreateCharacterRequest) => {
    const character = await api.createBaseCharacter(data);
    setCharacters((prev) => [...prev, character]);
    return character;
  };

  return {
    characters,
    loading,
    error,
    createCharacter,
    refetch: fetchCharacters,
  };
}

// Hook for base races (world-independent)
export function useBaseRaces() {
  const [races, setRaces] = React.useState<BaseRace[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchRaces = React.useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .listBaseRaces()
      .then(setRaces)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    fetchRaces();
  }, [fetchRaces]);

  const createRace = async (data: CreateRaceRequest) => {
    const race = await api.createBaseRace(data);
    setRaces((prev) => [...prev, race]);
    return race;
  };

  return { races, loading, error, createRace, refetch: fetchRaces };
}

// Hook for base classes (world-independent)
export function useBaseClasses() {
  const [classes, setClasses] = React.useState<BaseClass[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchClasses = React.useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .listBaseClasses()
      .then(setClasses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  const createClass = async (data: CreateClassRequest) => {
    const cls = await api.createBaseClass(data);
    setClasses((prev) => [...prev, cls]);
    return cls;
  };

  return { classes, loading, error, createClass, refetch: fetchClasses };
}

// Hook for base factions (world-independent)
export function useBaseFactions() {
  const [factions, setFactions] = React.useState<BaseFaction[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchFactions = React.useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .listBaseFactions()
      .then(setFactions)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    fetchFactions();
  }, [fetchFactions]);

  const createFaction = async (data: CreateFactionRequest) => {
    const faction = await api.createBaseFaction(data);
    setFactions((prev) => [...prev, faction]);
    return faction;
  };

  return { factions, loading, error, createFaction, refetch: fetchFactions };
}

// Hook for base monsters (world-independent)
export function useBaseMonsters() {
  const [monsters, setMonsters] = React.useState<BaseMonster[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchMonsters = React.useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .listBaseMonsters()
      .then(setMonsters)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    fetchMonsters();
  }, [fetchMonsters]);

  const createMonster = async (data: CreateMonsterRequest) => {
    const monster = await api.createBaseMonster(data);
    setMonsters((prev) => [...prev, monster]);
    return monster;
  };

  return { monsters, loading, error, createMonster, refetch: fetchMonsters };
}

// Hook for base items (world-independent)
export function useBaseItems() {
  const [items, setItems] = React.useState<BaseItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchItems = React.useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .listBaseItems()
      .then(setItems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const createItem = async (data: CreateItemRequest) => {
    const item = await api.createBaseItem(data);
    setItems((prev) => [...prev, item]);
    return item;
  };

  return { items, loading, error, createItem, refetch: fetchItems };
}

// Hook for base spells (world-independent)
export function useBaseSpells() {
  const [spells, setSpells] = React.useState<BaseSpell[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchSpells = React.useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .listBaseSpells()
      .then(setSpells)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    fetchSpells();
  }, [fetchSpells]);

  const createSpell = async (data: CreateSpellRequest) => {
    const spell = await api.createBaseSpell(data);
    setSpells((prev) => [...prev, spell]);
    return spell;
  };

  return { spells, loading, error, createSpell, refetch: fetchSpells };
}

// Hook for base feats (world-independent)
export function useBaseFeats() {
  const [feats, setFeats] = React.useState<BaseFeat[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchFeats = React.useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .listBaseFeats()
      .then(setFeats)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    fetchFeats();
  }, [fetchFeats]);

  const createFeat = async (data: CreateFeatRequest) => {
    const feat = await api.createBaseFeat(data);
    setFeats((prev) => [...prev, feat]);
    return feat;
  };

  return { feats, loading, error, createFeat, refetch: fetchFeats };
}

// ============================================================================
// Image Studio Hooks
// ============================================================================

// Hook for fetching user's generated images
export function useGeneratedImages(mode?: ImageGenerationMode) {
  const [images, setImages] = React.useState<GeneratedImage[]>([]);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchImages = React.useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .listGeneratedImages({ limit: 50, mode })
      .then((result) => {
        // Handle both response formats
        if ("images" in result) {
          setImages(result.images);
          setTotal(result.total);
        } else {
          setImages(result as unknown as GeneratedImage[]);
          setTotal((result as unknown as GeneratedImage[]).length);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [mode]);

  React.useEffect(() => {
    fetchImages();
  }, [fetchImages]);

  const deleteImage = async (id: string) => {
    await api.deleteGeneratedImage(id);
    setImages((prev) => prev.filter((img) => img.id !== id));
    setTotal((prev) => prev - 1);
  };

  return { images, total, loading, error, refetch: fetchImages, deleteImage };
}

// Hook for fetching user credits
export function useUserCredits() {
  const [credits, setCredits] = React.useState<UserCredits | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchCredits = React.useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .getUserCredits()
      .then(setCredits)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    fetchCredits();
  }, [fetchCredits]);

  return { credits, loading, error, refetch: fetchCredits };
}

// Hook for image generation state and methods
export function useImageGeneration() {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [lastGenerated, setLastGenerated] =
    React.useState<GeneratedImageResponse | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const generateImage = async (request: ImageGenerationRequest) => {
    setIsGenerating(true);
    setError(null);
    try {
      const result = await api.generateImage(request);
      setLastGenerated(result);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Generation failed";
      setError(message);
      throw err;
    } finally {
      setIsGenerating(false);
    }
  };

  const generateCustomImage = async (request: CustomImageGenerationRequest) => {
    setIsGenerating(true);
    setError(null);
    try {
      const result = await api.generateCustomImage(request);
      setLastGenerated(result);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Generation failed";
      setError(message);
      throw err;
    } finally {
      setIsGenerating(false);
    }
  };

  const removeBackground = async (request: BackgroundRemovalRequest) => {
    setIsGenerating(true);
    setError(null);
    try {
      const result = await api.removeBackground(request);
      setLastGenerated(result);
      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Background removal failed";
      setError(message);
      throw err;
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    isGenerating,
    lastGenerated,
    error,
    generateImage,
    generateCustomImage,
    removeBackground,
  };
}

// ============================================================================
// Encounter Hooks
// ============================================================================

// Hook for fetching active encounter
export function useActiveEncounter(campaignId: string | null) {
  const [encounter, setEncounter] = React.useState<Encounter | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchEncounter = React.useCallback(() => {
    if (!campaignId) {
      setEncounter(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    api
      .getActiveEncounter(campaignId)
      .then(setEncounter)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [campaignId]);

  React.useEffect(() => {
    fetchEncounter();
  }, [fetchEncounter]);

  return { encounter, loading, error, refetch: fetchEncounter };
}

// Hook for encounter actions
export function useEncounterActions(campaignId: string) {
  const [isStarting, setIsStarting] = React.useState(false);
  const [isEndingTurn, setIsEndingTurn] = React.useState(false);
  const [isRunningNPC, setIsRunningNPC] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const startEncounter = async (
    request: Omit<StartEncounterRequest, "request_id">,
  ): Promise<EncounterStartResult | null> => {
    setIsStarting(true);
    setError(null);
    try {
      const result = await api.startEncounter(campaignId, {
        ...request,
        request_id: `start-${Date.now()}`,
      });
      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to start encounter";
      setError(message);
      return null;
    } finally {
      setIsStarting(false);
    }
  };

  const endPlayerTurn = async (
    entityId: string,
    currentTurnEntityId: string,
  ): Promise<Encounter | null> => {
    setIsEndingTurn(true);
    setError(null);
    try {
      const result = await api.endPlayerTurn(campaignId, {
        request_id: `end-turn-${Date.now()}`,
        entity_id: entityId,
        current_turn_entity_id: currentTurnEntityId,
      });
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to end turn";
      setError(message);
      return null;
    } finally {
      setIsEndingTurn(false);
    }
  };

  const runNPCTurn = async (
    currentTurnEntityId: string,
    isMultiplayer = false,
  ): Promise<NPCTurnResult | null> => {
    setIsRunningNPC(true);
    setError(null);
    try {
      const result = await api.runNPCTurn(campaignId, {
        request_id: `npc-turn-${Date.now()}`,
        is_multiplayer: isMultiplayer,
        current_turn_entity_id: currentTurnEntityId,
      });
      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to run NPC turn";
      setError(message);
      return null;
    } finally {
      setIsRunningNPC(false);
    }
  };

  const applyDamage = async (
    combatantId: string,
    damage: number,
    damageType?: string,
  ): Promise<Encounter | null> => {
    setError(null);
    try {
      const result = await api.applyDamage(campaignId, {
        combatant_id: combatantId,
        damage,
        damage_type: damageType,
      });
      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to apply damage";
      setError(message);
      return null;
    }
  };

  const healCombatant = async (
    combatantId: string,
    amount: number,
  ): Promise<Encounter | null> => {
    setError(null);
    try {
      const result = await api.healCombatant(campaignId, {
        combatant_id: combatantId,
        amount,
      });
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to heal";
      setError(message);
      return null;
    }
  };

  const addCombatant = async (
    combatant: Combatant,
  ): Promise<Encounter | null> => {
    setError(null);
    try {
      const result = await api.addCombatant(campaignId, combatant);
      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to add combatant";
      setError(message);
      return null;
    }
  };

  const removeCombatant = async (
    combatantId: string,
  ): Promise<Encounter | null> => {
    setError(null);
    try {
      const result = await api.removeCombatant(campaignId, combatantId);
      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to remove combatant";
      setError(message);
      return null;
    }
  };

  const endEncounter = async (): Promise<Encounter | null> => {
    setError(null);
    try {
      const result = await api.endEncounter(campaignId);
      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to end encounter";
      setError(message);
      return null;
    }
  };

  return {
    isStarting,
    isEndingTurn,
    isRunningNPC,
    error,
    startEncounter,
    endPlayerTurn,
    runNPCTurn,
    applyDamage,
    healCombatant,
    addCombatant,
    removeCombatant,
    endEncounter,
    clearError: () => setError(null),
  };
}

// ============================================================================
// Party & Lobby Hooks
// ============================================================================

// Hook for fetching lobby information
export function useLobby(campaignId: string | null) {
  const [lobby, setLobby] = React.useState<LobbyResponse | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchLobby = React.useCallback(() => {
    if (!campaignId) {
      setLobby(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    api
      .getLobby(campaignId)
      .then(setLobby)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [campaignId]);

  React.useEffect(() => {
    fetchLobby();
  }, [fetchLobby]);

  return { lobby, loading, error, refetch: fetchLobby };
}

// Hook for party actions (join, leave, kick, select character)
export function usePartyActions(campaignId: string) {
  const [isJoining, setIsJoining] = React.useState(false);
  const [isLeaving, setIsLeaving] = React.useState(false);
  const [isKicking, setIsKicking] = React.useState(false);
  const [isSelecting, setIsSelecting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const joinCampaign = async (
    inviteCode: string,
  ): Promise<JoinCampaignResult | null> => {
    setIsJoining(true);
    setError(null);
    try {
      const result = await api.joinCampaign(inviteCode);
      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to join campaign";
      setError(message);
      return null;
    } finally {
      setIsJoining(false);
    }
  };

  const leaveCampaign = async (): Promise<boolean> => {
    setIsLeaving(true);
    setError(null);
    try {
      await api.leaveCampaign(campaignId);
      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to leave campaign";
      setError(message);
      return false;
    } finally {
      setIsLeaving(false);
    }
  };

  const kickMember = async (userId: string): Promise<boolean> => {
    setIsKicking(true);
    setError(null);
    try {
      await api.kickMember(campaignId, userId);
      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to kick member";
      setError(message);
      return false;
    } finally {
      setIsKicking(false);
    }
  };

  const selectCharacter = async (
    characterId: string,
  ): Promise<SelectCharacterResult | null> => {
    setIsSelecting(true);
    setError(null);
    try {
      const result = await api.selectCharacter(campaignId, characterId);
      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to select character";
      setError(message);
      return null;
    } finally {
      setIsSelecting(false);
    }
  };

  const regenerateInvite = async (): Promise<RegenerateInviteResult | null> => {
    setError(null);
    try {
      const result = await api.regenerateInvite(campaignId);
      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to regenerate invite";
      setError(message);
      return null;
    }
  };

  const updateMemberRole = async (
    userId: string,
    role: "host" | "admin" | "player",
  ): Promise<boolean> => {
    setError(null);
    try {
      await api.updateMemberRole(campaignId, userId, role);
      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update role";
      setError(message);
      return false;
    }
  };

  return {
    isJoining,
    isLeaving,
    isKicking,
    isSelecting,
    error,
    joinCampaign,
    leaveCampaign,
    kickMember,
    selectCharacter,
    regenerateInvite,
    updateMemberRole,
    clearError: () => setError(null),
  };
}

// Hook for fetching user's campaign memberships
export function useMyCampaigns() {
  const [campaigns, setCampaigns] = React.useState<UserCampaignMembership[]>(
    [],
  );
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchCampaigns = React.useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .getMyCampaigns()
      .then(setCampaigns)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  return { campaigns, loading, error, refetch: fetchCampaigns };
}

// ============================================================================
// Profile & Notification Hooks
// ============================================================================

// Hook for fetching and managing user profile
export function useProfile() {
  const [profile, setProfile] = React.useState<Profile | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchProfile = React.useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .getProfile()
      .then(setProfile)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = async (
    data: ProfileUpdate,
  ): Promise<Profile | null> => {
    setError(null);
    try {
      const updated = await api.updateProfile(data);
      setProfile(updated);
      return updated;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update profile";
      setError(message);
      return null;
    }
  };

  return { profile, loading, error, updateProfile, refetch: fetchProfile };
}

// Hook for fetching notifications
export function useNotifications(unreadOnly = false) {
  const [notifications, setNotifications] = React.useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchNotifications = React.useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .getNotifications(unreadOnly)
      .then((result) => {
        setNotifications(result.notifications);
        setUnreadCount(result.unread_count);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [unreadOnly]);

  React.useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markAsRead = async (notificationId: string): Promise<boolean> => {
    try {
      await api.markNotificationRead(notificationId);
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notificationId
            ? { ...n, read_at: new Date().toISOString() }
            : n,
        ),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      return true;
    } catch (err) {
      return false;
    }
  };

  const markAllAsRead = async (): Promise<number> => {
    try {
      const result = await api.markAllNotificationsRead();
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read_at: new Date().toISOString() })),
      );
      setUnreadCount(0);
      return result.marked_read;
    } catch (err) {
      return 0;
    }
  };

  const deleteNotification = async (
    notificationId: string,
  ): Promise<boolean> => {
    try {
      await api.deleteNotification(notificationId);
      setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
      return true;
    } catch (err) {
      return false;
    }
  };

  return {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refetch: fetchNotifications,
  };
}

// Hook for just the unread notification count
export function useUnreadNotificationCount() {
  const [count, setCount] = React.useState(0);
  const [loading, setLoading] = React.useState(true);

  const fetchCount = React.useCallback(() => {
    api
      .getUnreadCount()
      .then((result) => setCount(result.unread_count))
      .catch(() => setCount(0))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    fetchCount();
    // Poll every 30 seconds for updates
    const interval = setInterval(fetchCount, 30000);
    return () => clearInterval(interval);
  }, [fetchCount]);

  return { count, loading, refetch: fetchCount };
}
