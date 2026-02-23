import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Backend API base URL
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8002/api/v1";

// Generic fetch wrapper with auth
async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (session?.access_token) {
    (headers as Record<string, string>)["Authorization"] =
      `Bearer ${session.access_token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ error: "Unknown error" }));
    throw new Error(error.error?.message || error.error || "API Error");
  }

  const json = await response.json();
  return json.data;
}

// API Types
export interface Workspace {
  id: string;
  name: string;
  slug: string;
  plan: string;
  role: string;
  created_at: string;
  updated_at: string;
}

export interface Campaign {
  id: string;
  workspace_id: string;
  project_id: string | null;
  name: string;
  description: string | null;
  world_id: string | null;
  status: "draft" | "active" | "completed" | "archived";
  settings: Record<string, unknown>;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Character {
  id: string;
  campaign_id: string;
  user_id: string;
  name: string;
  race: string | null;
  class: string | null;
  level: number;
  stats: {
    str: number;
    dex: number;
    con: number;
    int: number;
    wis: number;
    cha: number;
  };
  hp: number;
  max_hp: number;
  ac: number;
  backstory: string | null;
  avatar_url: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export type EventType = "user_action" | "gm_response" | "system" | "dice_roll";

export interface Event {
  id: string;
  campaign_id: string;
  type: EventType;
  content: string;
  metadata: Record<string, unknown>;
  created_by: string | null;
  created_at: string;
}

export interface CreateEventResult {
  user_event: Event;
  gm_event: Event | null;
}

// Dice Roll Types
export type RollType =
  | "attack"
  | "skill_check"
  | "saving_throw"
  | "damage"
  | "custom";
export type RollMode = "normal" | "advantage" | "disadvantage";

export interface DiceRollRequest {
  roll_type?: RollType;
  mode?: RollMode;
  modifier?: number;
  description?: string;
  dice_notation?: string;
  is_critical?: boolean;
}

export interface DiceRollResult {
  dice_notation: string;
  rolls: number[];
  modifier: number;
  total: number;
  roll_type: string;
  mode: string;
  is_critical_hit: boolean;
  is_critical_miss: boolean;
  description: string;
  message: string;
}

export interface DiceRollEventResult {
  roll_event: Event;
  roll_result: DiceRollResult;
  gm_event: Event | null;
}

// API Functions
export const api = {
  // Workspaces
  listWorkspaces: () => fetchApi<Workspace[]>("/workspaces"),
  getWorkspace: (id: string) => fetchApi<Workspace>(`/workspaces/${id}`),
  createWorkspace: (data: { name: string; slug: string }) =>
    fetchApi<Workspace>("/workspaces", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Campaigns
  listCampaigns: (workspaceId: string, status?: string) => {
    const params = new URLSearchParams({ workspace_id: workspaceId });
    if (status) params.append("status", status);
    return fetchApi<Campaign[]>(`/campaigns?${params}`);
  },
  getCampaign: (id: string) => fetchApi<Campaign>(`/campaigns/${id}`),
  createCampaign: (data: {
    workspace_id: string;
    name: string;
    description?: string;
  }) =>
    fetchApi<Campaign>("/campaigns", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateCampaign: (
    id: string,
    data: Partial<{ name: string; description: string; status: string }>,
  ) =>
    fetchApi<Campaign>(`/campaigns/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  deleteCampaign: (id: string) =>
    fetchApi<void>(`/campaigns/${id}`, { method: "DELETE" }),

  // Characters
  listCharacters: (campaignId: string) =>
    fetchApi<Character[]>(`/characters?campaign_id=${campaignId}`),
  getCharacter: (id: string) => fetchApi<Character>(`/characters/${id}`),
  createCharacter: (data: {
    campaign_id: string;
    name: string;
    race?: string;
    class?: string;
  }) =>
    fetchApi<Character>("/characters", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateCharacter: (
    id: string,
    data: Partial<{
      name: string;
      race: string;
      class: string;
      level: number;
      hp: number;
      max_hp: number;
      ac: number;
    }>,
  ) =>
    fetchApi<Character>(`/characters/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  deleteCharacter: (id: string) =>
    fetchApi<void>(`/characters/${id}`, { method: "DELETE" }),

  // Events
  listEvents: (
    campaignId: string,
    options?: { limit?: number; before?: string; type?: EventType },
  ) => {
    const params = new URLSearchParams();
    if (options?.limit) params.append("limit", String(options.limit));
    if (options?.before) params.append("before", options.before);
    if (options?.type) params.append("event_type", options.type);
    const query = params.toString() ? `?${params}` : "";
    return fetchApi<Event[]>(`/campaigns/${campaignId}/events${query}`);
  },
  getEvent: (campaignId: string, eventId: string) =>
    fetchApi<Event>(`/campaigns/${campaignId}/events/${eventId}`),
  createEvent: (
    campaignId: string,
    data: { content: string; type?: EventType },
    generateGmResponse = true,
  ) =>
    fetchApi<CreateEventResult>(
      `/campaigns/${campaignId}/events?generate_gm_response=${generateGmResponse}`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    ),
  deleteEvent: (campaignId: string, eventId: string) =>
    fetchApi<void>(`/campaigns/${campaignId}/events/${eventId}`, {
      method: "DELETE",
    }),

  // Dice Rolls
  rollDice: (
    campaignId: string,
    data: DiceRollRequest,
    generateGmResponse = true,
  ) =>
    fetchApi<DiceRollEventResult>(
      `/campaigns/${campaignId}/events/dice-roll?generate_gm_response=${generateGmResponse}`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    ),
};
