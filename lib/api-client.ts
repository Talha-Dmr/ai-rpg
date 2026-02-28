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

  const isDev = process.env.NODE_ENV === "development";

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  // Add dev bypass header in development mode
  if (isDev && !session?.access_token) {
    (headers as Record<string, string>)["X-Dev-Bypass"] = "true";
  }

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
  speed: number;
  initiative: number;
  proficiency_bonus: number;
  skills: {
    acrobatics: number;
    animal_handling: number;
    arcana: number;
    athletics: number;
    deception: number;
    history: number;
    insight: number;
    intimidation: number;
    investigation: number;
    medicine: number;
    nature: number;
    perception: number;
    performance: number;
    persuasion: number;
    religion: number;
    sleight_of_hand: number;
    stealth: number;
    survival: number;
  };
  saves: {
    save_str: number;
    save_dex: number;
    save_con: number;
    save_int: number;
    save_wis: number;
    save_cha: number;
  };
  backstory: string | null;
  avatar_url: string | null;
  is_public: boolean;
  // Roleplay fields
  pronouns: string | null;
  aliases: string | null;
  brief_description: string | null;
  appearance: string | null;
  personality: string | null;
  mannerisms: string | null;
  // Game mechanics
  xp: number;
  hit_dice_available: number | null;
  alignment: string | null;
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

// World Browsing Types
export interface WorldMetrics {
  plays: number;
  likes: number;
  clones: number;
}

export interface WorldCreator {
  id: string | null;
  name: string;
  avatar: string | null;
}

export interface TemplateWorld {
  id: string;
  name: string;
  description: string | null;
  theme: string | null;
  image: string | null;
  authors_note: string | null;
  is_public: boolean;
  profile_id: string;
  creator: WorldCreator | null;
  metrics: WorldMetrics;
  created_at: string;
  updated_at: string;
}

export interface TemplateWorldListItem {
  id: string;
  name: string;
  description: string | null;
  theme: string | null;
  image: string | null;
  creator: WorldCreator | null;
  metrics: WorldMetrics;
  is_featured: boolean;
  created_at: string;
}

export interface WorldCharacter {
  id: string;
  name: string;
  race: string | null;
  character_class: string | null;
  level: number;
  brief_description: string | null;
  image: string | null;
}

export interface WorldQuest {
  id: string;
  name: string;
  description: string | null;
  type: string | null;
  is_main: boolean;
}

export interface WorldArea {
  id: string;
  name: string;
  description: string | null;
  type: string | null;
  image: string | null;
}

export interface WorldLore {
  id: string;
  name: string;
  content: string | null;
  category: string | null;
}

export interface WorldContent {
  characters: WorldCharacter[];
  quests: WorldQuest[];
  areas: WorldArea[];
  lore: WorldLore[];
}

export interface WorldListParams {
  search?: string;
  theme?: string;
  sort?: "popular" | "new" | "name";
  limit?: number;
  offset?: number;
}

// Workshop Types
export interface WorkshopWorld {
  id: string;
  profile_id: string;
  name: string;
  slug: string | null;
  description: string | null;
  theme: string;
  image: string | null;
  cover_image: string | null;
  authors_note: string | null;
  currencies: Record<string, unknown>;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkshopCharacter {
  id: string;
  template_world_id: string;
  name: string;
  slug: string | null;
  image: string | null;
  description: string | null;
  race: string | null;
  class: string | null;
  level: number;
  stats: Record<string, number>;
  hp: number;
  max_hp: number;
  ac: number;
  speed: number;
  initiative: number;
  proficiency_bonus: number;
  skills: Record<string, number>;
  saves: Record<string, number>;
  backstory: string | null;
  pronouns: string | null;
  aliases: string | null;
  brief_description: string | null;
  appearance: string | null;
  personality: string | null;
  mannerisms: string | null;
  alignment: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkshopArea {
  id: string;
  template_world_id: string;
  name: string;
  description: string | null;
  type: string;
  image: string | null;
  map_x: number | null;
  map_y: number | null;
  parent_area_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkshopPage {
  id: string;
  template_world_id: string;
  title: string;
  slug: string | null;
  content: string | null;
  category: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkshopQuest {
  id: string;
  template_world_id: string;
  title: string;
  description: string | null;
  is_main: boolean;
  min_level: number;
  max_level: number | null;
  rewards: Record<string, unknown>;
  prerequisites: string[];
  created_at: string;
  updated_at: string;
}

export interface WorldStats {
  characters: number;
  areas: number;
  pages: number;
  quests: number;
}

export interface CreateWorldRequest {
  name: string;
  slug?: string;
  description?: string;
  theme?: string;
  image?: string;
  cover_image?: string;
  authors_note?: string;
  currencies?: Record<string, unknown>;
  is_public?: boolean;
}

export interface UpdateWorldRequest extends Partial<CreateWorldRequest> {}

export interface CreateCharacterRequest {
  name: string;
  slug?: string;
  image?: string;
  description?: string;
  race?: string;
  class?: string;
  level?: number;
  stats?: Record<string, number>;
  hp?: number;
  max_hp?: number;
  ac?: number;
  speed?: number;
  initiative?: number;
  proficiency_bonus?: number;
  skills?: Record<string, number>;
  saves?: Record<string, number>;
  backstory?: string;
  pronouns?: string;
  aliases?: string;
  brief_description?: string;
  appearance?: string;
  personality?: string;
  mannerisms?: string;
  alignment?: string;
  is_public?: boolean;
}

export interface UpdateCharacterRequest extends Partial<CreateCharacterRequest> {}

export interface CreateAreaRequest {
  name: string;
  description?: string;
  type?: string;
  image?: string;
  map_x?: number;
  map_y?: number;
  parent_area_id?: string;
}

export interface UpdateAreaRequest extends Partial<CreateAreaRequest> {}

export interface CreatePageRequest {
  title: string;
  slug?: string;
  content?: string;
  category?: string;
  is_public?: boolean;
}

export interface UpdatePageRequest extends Partial<CreatePageRequest> {}

export interface CreateQuestRequest {
  title: string;
  description?: string;
  is_main?: boolean;
  min_level?: number;
  max_level?: number;
  rewards?: Record<string, unknown>;
  prerequisites?: string[];
}

export interface UpdateQuestRequest extends Partial<CreateQuestRequest> {}

// Workshop Extended Types
export interface WorkshopRace {
  id: string;
  template_world_id: string;
  name: string;
  slug: string | null;
  description: string | null;
  image: string | null;
  bonuses: Record<string, number>;
  traits: string[];
  languages: string[];
  speed: number;
  size: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkshopClass {
  id: string;
  template_world_id: string;
  name: string;
  slug: string | null;
  description: string | null;
  image: string | null;
  hit_die: string;
  primary_ability: string[];
  saving_throws: string[];
  armor_proficiencies: string[];
  weapon_proficiencies: string[];
  skill_choices: number;
  available_skills: string[];
  starting_equipment: Record<string, unknown>;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkshopFaction {
  id: string;
  template_world_id: string;
  name: string;
  slug: string | null;
  description: string | null;
  image: string | null;
  type: string;
  alignment: string | null;
  goals: string | null;
  leader: string | null;
  headquarters: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkshopMonster {
  id: string;
  template_world_id: string;
  name: string;
  slug: string | null;
  description: string | null;
  image: string | null;
  size: string;
  type: string;
  alignment: string | null;
  armor_class: number;
  hit_points: number;
  hit_die: string;
  speed: number;
  stats: Record<string, number>;
  skills: Record<string, number>;
  saves: Record<string, number>;
  senses: string[];
  languages: string[];
  challenge_rating: string;
  xp: number;
  actions: Record<string, unknown>[];
  legendary_actions: Record<string, unknown>[];
  special_abilities: Record<string, unknown>[];
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkshopItem {
  id: string;
  template_world_id: string;
  name: string;
  slug: string | null;
  description: string | null;
  image: string | null;
  type: string;
  subtype: string | null;
  rarity: string;
  requires_attunement: boolean;
  weight: number;
  cost: string | null;
  damage: string | null;
  damage_type: string | null;
  armor_class: number | null;
  properties: Record<string, unknown>;
  effects: Record<string, unknown>[];
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkshopSpell {
  id: string;
  template_world_id: string;
  name: string;
  slug: string | null;
  description: string | null;
  level: number;
  school: string;
  casting_time: string;
  range: string;
  components: string[];
  material: string | null;
  duration: string;
  concentration: boolean;
  ritual: boolean;
  classes: string[];
  damage: string | null;
  damage_type: string | null;
  save: string | null;
  higher_levels: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkshopFeat {
  id: string;
  template_world_id: string;
  name: string;
  slug: string | null;
  description: string | null;
  prerequisite: string | null;
  ability_increase: string | null;
  benefits: Record<string, unknown>[];
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

// Base Entity Types (World-independent content library)
export interface BaseCharacter {
  id: string;
  profile_id: string;
  name: string;
  slug: string | null;
  description: string | null;
  race: string | null;
  class: string | null;
  level: number;
  hp: number;
  max_hp: number;
  ac: number;
  speed: number;
  backstory: string | null;
  pronouns: string | null;
  alignment: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface BaseRace {
  id: string;
  profile_id: string;
  name: string;
  slug: string | null;
  description: string | null;
  bonuses: Record<string, number>;
  traits: string[];
  languages: string[];
  speed: number;
  size: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface BaseClass {
  id: string;
  profile_id: string;
  name: string;
  slug: string | null;
  description: string | null;
  hit_die: string;
  primary_ability: string[];
  saving_throws: string[];
  armor_proficiencies: string[];
  weapon_proficiencies: string[];
  skill_choices: number;
  available_skills: string[];
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface BaseFaction {
  id: string;
  profile_id: string;
  name: string;
  slug: string | null;
  description: string | null;
  type: string;
  alignment: string | null;
  goals: string | null;
  leader: string | null;
  headquarters: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface BaseMonster {
  id: string;
  profile_id: string;
  name: string;
  slug: string | null;
  description: string | null;
  size: string;
  type: string;
  alignment: string | null;
  armor_class: number;
  hit_points: number;
  speed: number;
  challenge_rating: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface BaseItem {
  id: string;
  profile_id: string;
  name: string;
  slug: string | null;
  description: string | null;
  type: string;
  rarity: string;
  requires_attunement: boolean;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface BaseSpell {
  id: string;
  profile_id: string;
  name: string;
  slug: string | null;
  description: string | null;
  level: number;
  school: string;
  casting_time: string;
  range: string;
  duration: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface BaseFeat {
  id: string;
  profile_id: string;
  name: string;
  slug: string | null;
  description: string | null;
  prerequisite: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

// Encounter Types
export type EncounterState = "setup" | "active" | "completed";
export type CombatantType = "player" | "npc" | "monster";
export type CombatantStatus =
  | "unscathed"
  | "minor_injuries"
  | "bloodied"
  | "critical"
  | "dead";

export interface Combatant {
  id: string;
  name: string;
  type: CombatantType;
  initiative: number;
  hp: number;
  max_hp: number;
  ac: number;
  is_player: boolean;
  status: CombatantStatus;
  conditions: string[];
  entity_id: string | null;
  avatar_url: string | null;
}

export interface Encounter {
  id: string;
  campaign_id: string;
  state: EncounterState;
  round: number;
  current_turn_index: number;
  combatants: Combatant[];
  turn_order: string[];
  created_at: string;
  updated_at: string;
}

export interface StartEncounterRequest {
  request_id: string;
  event_choice_roll_id?: string;
  is_multiplayer?: boolean;
  combatants?: Combatant[];
}

export interface EndTurnRequest {
  request_id: string;
  entity_id: string;
  current_turn_entity_id: string;
}

export interface RunNPCTurnRequest {
  request_id: string;
  is_multiplayer?: boolean;
  current_turn_entity_id: string;
}

export interface ApplyDamageRequest {
  combatant_id: string;
  damage: number;
  damage_type?: string;
}

export interface HealRequest {
  combatant_id: string;
  amount: number;
}

export interface EncounterStartResult {
  encounter: Encounter;
  initiative_rolls: Array<{
    combatant_id: string;
    combatant_name: string;
    initiative: number;
    dex_modifier: number;
  }>;
}

export interface NPCTurnResult {
  encounter: Encounter;
  action_description: string;
  gm_event_id: string | null;
}

// Extended Create Request Types
export interface CreateRaceRequest {
  name: string;
  slug?: string;
  description?: string;
  image?: string;
  bonuses?: Record<string, number>;
  traits?: string[];
  languages?: string[];
  speed?: number;
  size?: string;
  is_public?: boolean;
}

export interface UpdateRaceRequest extends Partial<CreateRaceRequest> {}

export interface CreateClassRequest {
  name: string;
  slug?: string;
  description?: string;
  image?: string;
  hit_die?: string;
  primary_ability?: string[];
  saving_throws?: string[];
  armor_proficiencies?: string[];
  weapon_proficiencies?: string[];
  skill_choices?: number;
  available_skills?: string[];
  starting_equipment?: Record<string, unknown>;
  is_public?: boolean;
}

export interface UpdateClassRequest extends Partial<CreateClassRequest> {}

export interface CreateFactionRequest {
  name: string;
  slug?: string;
  description?: string;
  image?: string;
  type?: string;
  alignment?: string;
  goals?: string;
  leader?: string;
  headquarters?: string;
  is_public?: boolean;
}

export interface UpdateFactionRequest extends Partial<CreateFactionRequest> {}

export interface CreateMonsterRequest {
  name: string;
  slug?: string;
  description?: string;
  image?: string;
  size?: string;
  type?: string;
  alignment?: string;
  armor_class?: number;
  hit_points?: number;
  hit_die?: string;
  speed?: number;
  stats?: Record<string, number>;
  skills?: Record<string, number>;
  saves?: Record<string, number>;
  senses?: string[];
  languages?: string[];
  challenge_rating?: string;
  xp?: number;
  actions?: Record<string, unknown>[];
  legendary_actions?: Record<string, unknown>[];
  special_abilities?: Record<string, unknown>[];
  is_public?: boolean;
}

export interface UpdateMonsterRequest extends Partial<CreateMonsterRequest> {}

export interface CreateItemRequest {
  name: string;
  type: string;
  slug?: string;
  description?: string;
  image?: string;
  subtype?: string;
  rarity?: string;
  requires_attunement?: boolean;
  weight?: number;
  cost?: string;
  damage?: string;
  damage_type?: string;
  armor_class?: number;
  properties?: Record<string, unknown>;
  effects?: Record<string, unknown>[];
  is_public?: boolean;
}

export interface UpdateItemRequest extends Partial<CreateItemRequest> {}

export interface CreateSpellRequest {
  name: string;
  slug?: string;
  description?: string;
  level?: number;
  school?: string;
  casting_time?: string;
  range?: string;
  components?: string[];
  material?: string;
  duration?: string;
  concentration?: boolean;
  ritual?: boolean;
  classes?: string[];
  damage?: string;
  damage_type?: string;
  save?: string;
  higher_levels?: string;
  is_public?: boolean;
}

export interface UpdateSpellRequest extends Partial<CreateSpellRequest> {}

export interface CreateFeatRequest {
  name: string;
  slug?: string;
  description?: string;
  prerequisite?: string;
  ability_increase?: string;
  benefits?: Record<string, unknown>[];
  is_public?: boolean;
}

export interface UpdateFeatRequest extends Partial<CreateFeatRequest> {}

// Image Studio Types
export type ImageGenerationMode =
  | "text-to-image"
  | "image-to-image"
  | "combine"
  | "remove-bg";
export type ImageSize = "1:1" | "4:3" | "3:4" | "16:9" | "9:16";
export type ImageSource = "gemini" | "mock";

export interface GeneratedImage {
  id: string;
  profile_id: string;
  url: string;
  prompt: string;
  source: ImageSource | null;
  mode: ImageGenerationMode;
  model: string;
  size_id: ImageSize;
  credits_used: number;
  source_image_urls: string[] | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface ImageGenerationRequest {
  request_id: string;
  mode?: ImageGenerationMode;
  prompt: string;
  size_id?: ImageSize;
  source_image_urls?: string[];
}

export interface CustomImageGenerationRequest {
  request_id: string;
  entity_type: string;
  entity_name: string;
  entity_description?: string;
  style_hints?: string[];
  size_id?: ImageSize;
}

export interface BackgroundRemovalRequest {
  request_id: string;
  image_url: string;
}

export interface GeneratedImageResponse {
  request_id: string;
  image: GeneratedImage;
  credits_remaining: number;
}

export interface UserCredits {
  balance: number;
  total_purchased: number;
  total_used: number;
}

// ============================================================================
// Party & Lobby Types
// ============================================================================

export interface CampaignProfile {
  id: string;
  campaign_id: string;
  user_id: string;
  character_id: string | null;
  role: "host" | "admin" | "player";
  joined_at: string;
}

export interface LobbyMemberCharacter {
  id: string;
  name: string;
  race: string | null;
  class_name: string | null;
  level: number;
  avatar_url: string | null;
}

export interface LobbyMember {
  id: string;
  user_id: string;
  role: "host" | "admin" | "player";
  joined_at: string;
  character: LobbyMemberCharacter | null;
}

export interface LobbyCampaignInfo {
  id: string;
  name: string;
  description: string | null;
  status: string;
  invite_code: string;
  world_id: string | null;
}

export interface LobbyResponse {
  campaign: LobbyCampaignInfo;
  members: LobbyMember[];
  available_characters: LobbyMemberCharacter[];
}

export interface JoinCampaignResult {
  campaign_id: string;
  campaign_name: string;
  role: string;
  invite_code: string;
}

export interface SelectCharacterResult {
  profile_id: string;
  campaign_id: string;
  character_id: string;
  character_name: string;
}

export interface RegenerateInviteResult {
  campaign_id: string;
  invite_code: string;
}

export interface KickMemberResult {
  kicked_user_id: string;
  campaign_id: string;
  message: string;
}

export interface UserCampaignMembership {
  id: string;
  name: string;
  description: string | null;
  status: string;
  workspace_id: string;
  invite_code: string;
  role: string;
  joined_at: string;
}

// ============================================================================
// Profile & Notification Types
// ============================================================================

export interface Profile {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  preferences: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface ProfileUpdate {
  display_name?: string;
  username?: string;
  bio?: string;
  avatar_url?: string;
  preferences?: Record<string, unknown>;
}

export type NotificationType =
  | "invite"
  | "mention"
  | "system"
  | "combat"
  | "level_up"
  | "achievement";

export interface Notification {
  id: string;
  recipient_profile_id: string;
  type: NotificationType;
  title: string;
  body: string | null;
  data: Record<string, unknown>;
  read_at: string | null;
  created_at: string;
}

export interface NotificationListResponse {
  notifications: Notification[];
  unread_count: number;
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
    level?: number;
    stats?: {
      str: number;
      dex: number;
      con: number;
      int: number;
      wis: number;
      cha: number;
    };
    hp?: number;
    max_hp?: number;
    ac?: number;
    speed?: number;
    initiative?: number;
    proficiency_bonus?: number;
    skills?: Record<string, number>;
    saves?: Record<string, number>;
    // Roleplay fields
    pronouns?: string;
    aliases?: string;
    brief_description?: string;
    appearance?: string;
    personality?: string;
    mannerisms?: string;
    // Game mechanics
    xp?: number;
    hit_dice_available?: number;
    alignment?: string;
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
      speed: number;
      initiative: number;
      proficiency_bonus: number;
      skills: Record<string, number>;
      saves: Record<string, number>;
      backstory: string;
      // Roleplay fields
      pronouns: string;
      aliases: string;
      brief_description: string;
      appearance: string;
      personality: string;
      mannerisms: string;
      // Game mechanics
      xp: number;
      hit_dice_available: number;
      alignment: string;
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

  // World Browsing
  listWorlds: (params?: WorldListParams) => {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.append("search", params.search);
    if (params?.theme) searchParams.append("theme", params.theme);
    if (params?.sort) searchParams.append("sort", params.sort);
    if (params?.limit) searchParams.append("limit", String(params.limit));
    if (params?.offset) searchParams.append("offset", String(params.offset));
    const query = searchParams.toString() ? `?${searchParams}` : "";
    return fetchApi<TemplateWorldListItem[]>(`/worlds${query}`);
  },
  getWorld: (id: string) => fetchApi<TemplateWorld>(`/worlds/${id}`),
  getWorldContent: (id: string) =>
    fetchApi<WorldContent>(`/worlds/${id}/content`),
  listWorldThemes: () => fetchApi<string[]>("/worlds/themes"),

  // Workshop - Worlds
  listMyWorlds: () => fetchApi<WorkshopWorld[]>("/workshop/worlds"),
  getWorkshopWorld: (id: string) =>
    fetchApi<WorkshopWorld>(`/workshop/worlds/${id}`),
  createWorld: (data: CreateWorldRequest) =>
    fetchApi<WorkshopWorld>("/workshop/worlds", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateWorld: (id: string, data: UpdateWorldRequest) =>
    fetchApi<WorkshopWorld>(`/workshop/worlds/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  deleteWorld: (id: string) =>
    fetchApi<void>(`/workshop/worlds/${id}`, { method: "DELETE" }),
  getWorldStats: (id: string) =>
    fetchApi<WorldStats>(`/workshop/worlds/${id}/stats`),

  // Workshop - Characters
  listWorldCharacters: (worldId: string) =>
    fetchApi<WorkshopCharacter[]>(`/workshop/worlds/${worldId}/characters`),
  getWorkshopCharacter: (id: string) =>
    fetchApi<WorkshopCharacter>(`/workshop/characters/${id}`),
  createWorldCharacter: (worldId: string, data: CreateCharacterRequest) =>
    fetchApi<WorkshopCharacter>(`/workshop/worlds/${worldId}/characters`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateWorkshopCharacter: (id: string, data: UpdateCharacterRequest) =>
    fetchApi<WorkshopCharacter>(`/workshop/characters/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  deleteWorkshopCharacter: (id: string) =>
    fetchApi<void>(`/workshop/characters/${id}`, { method: "DELETE" }),

  // Workshop - Areas
  listWorldAreas: (worldId: string) =>
    fetchApi<WorkshopArea[]>(`/workshop/worlds/${worldId}/areas`),
  getWorkshopArea: (id: string) =>
    fetchApi<WorkshopArea>(`/workshop/areas/${id}`),
  createWorldArea: (worldId: string, data: CreateAreaRequest) =>
    fetchApi<WorkshopArea>(`/workshop/worlds/${worldId}/areas`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateWorkshopArea: (id: string, data: UpdateAreaRequest) =>
    fetchApi<WorkshopArea>(`/workshop/areas/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  deleteWorkshopArea: (id: string) =>
    fetchApi<void>(`/workshop/areas/${id}`, { method: "DELETE" }),

  // Workshop - Pages
  listWorldPages: (worldId: string) =>
    fetchApi<WorkshopPage[]>(`/workshop/worlds/${worldId}/pages`),
  getWorkshopPage: (id: string) =>
    fetchApi<WorkshopPage>(`/workshop/pages/${id}`),
  createWorldPage: (worldId: string, data: CreatePageRequest) =>
    fetchApi<WorkshopPage>(`/workshop/worlds/${worldId}/pages`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateWorkshopPage: (id: string, data: UpdatePageRequest) =>
    fetchApi<WorkshopPage>(`/workshop/pages/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  deleteWorkshopPage: (id: string) =>
    fetchApi<void>(`/workshop/pages/${id}`, { method: "DELETE" }),

  // Workshop - Quests
  listWorldQuests: (worldId: string) =>
    fetchApi<WorkshopQuest[]>(`/workshop/worlds/${worldId}/quests`),
  getWorkshopQuest: (id: string) =>
    fetchApi<WorkshopQuest>(`/workshop/quests/${id}`),
  createWorldQuest: (worldId: string, data: CreateQuestRequest) =>
    fetchApi<WorkshopQuest>(`/workshop/worlds/${worldId}/quests`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateWorkshopQuest: (id: string, data: UpdateQuestRequest) =>
    fetchApi<WorkshopQuest>(`/workshop/quests/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  deleteWorkshopQuest: (id: string) =>
    fetchApi<void>(`/workshop/quests/${id}`, { method: "DELETE" }),

  // Workshop - Races
  listWorldRaces: (worldId: string) =>
    fetchApi<WorkshopRace[]>(`/workshop/worlds/${worldId}/races`),
  getWorkshopRace: (id: string) =>
    fetchApi<WorkshopRace>(`/workshop/races/${id}`),
  createWorldRace: (worldId: string, data: CreateRaceRequest) =>
    fetchApi<WorkshopRace>(`/workshop/worlds/${worldId}/races`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateWorkshopRace: (id: string, data: UpdateRaceRequest) =>
    fetchApi<WorkshopRace>(`/workshop/races/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  deleteWorkshopRace: (id: string) =>
    fetchApi<void>(`/workshop/races/${id}`, { method: "DELETE" }),

  // Workshop - Classes
  listWorldClasses: (worldId: string) =>
    fetchApi<WorkshopClass[]>(`/workshop/worlds/${worldId}/classes`),
  getWorkshopClass: (id: string) =>
    fetchApi<WorkshopClass>(`/workshop/classes/${id}`),
  createWorldClass: (worldId: string, data: CreateClassRequest) =>
    fetchApi<WorkshopClass>(`/workshop/worlds/${worldId}/classes`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateWorkshopClass: (id: string, data: UpdateClassRequest) =>
    fetchApi<WorkshopClass>(`/workshop/classes/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  deleteWorkshopClass: (id: string) =>
    fetchApi<void>(`/workshop/classes/${id}`, { method: "DELETE" }),

  // Workshop - Factions
  listWorldFactions: (worldId: string) =>
    fetchApi<WorkshopFaction[]>(`/workshop/worlds/${worldId}/factions`),
  getWorkshopFaction: (id: string) =>
    fetchApi<WorkshopFaction>(`/workshop/factions/${id}`),
  createWorldFaction: (worldId: string, data: CreateFactionRequest) =>
    fetchApi<WorkshopFaction>(`/workshop/worlds/${worldId}/factions`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateWorkshopFaction: (id: string, data: UpdateFactionRequest) =>
    fetchApi<WorkshopFaction>(`/workshop/factions/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  deleteWorkshopFaction: (id: string) =>
    fetchApi<void>(`/workshop/factions/${id}`, { method: "DELETE" }),

  // Workshop - Monsters
  listWorldMonsters: (worldId: string) =>
    fetchApi<WorkshopMonster[]>(`/workshop/worlds/${worldId}/monsters`),
  getWorkshopMonster: (id: string) =>
    fetchApi<WorkshopMonster>(`/workshop/monsters/${id}`),
  createWorldMonster: (worldId: string, data: CreateMonsterRequest) =>
    fetchApi<WorkshopMonster>(`/workshop/worlds/${worldId}/monsters`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateWorkshopMonster: (id: string, data: UpdateMonsterRequest) =>
    fetchApi<WorkshopMonster>(`/workshop/monsters/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  deleteWorkshopMonster: (id: string) =>
    fetchApi<void>(`/workshop/monsters/${id}`, { method: "DELETE" }),

  // Workshop - Items
  listWorldItems: (worldId: string) =>
    fetchApi<WorkshopItem[]>(`/workshop/worlds/${worldId}/items`),
  getWorkshopItem: (id: string) =>
    fetchApi<WorkshopItem>(`/workshop/items/${id}`),
  createWorldItem: (worldId: string, data: CreateItemRequest) =>
    fetchApi<WorkshopItem>(`/workshop/worlds/${worldId}/items`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateWorkshopItem: (id: string, data: UpdateItemRequest) =>
    fetchApi<WorkshopItem>(`/workshop/items/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  deleteWorkshopItem: (id: string) =>
    fetchApi<void>(`/workshop/items/${id}`, { method: "DELETE" }),

  // Workshop - Spells
  listWorldSpells: (worldId: string) =>
    fetchApi<WorkshopSpell[]>(`/workshop/worlds/${worldId}/spells`),
  getWorkshopSpell: (id: string) =>
    fetchApi<WorkshopSpell>(`/workshop/spells/${id}`),
  createWorldSpell: (worldId: string, data: CreateSpellRequest) =>
    fetchApi<WorkshopSpell>(`/workshop/worlds/${worldId}/spells`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateWorkshopSpell: (id: string, data: UpdateSpellRequest) =>
    fetchApi<WorkshopSpell>(`/workshop/spells/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  deleteWorkshopSpell: (id: string) =>
    fetchApi<void>(`/workshop/spells/${id}`, { method: "DELETE" }),

  // Workshop - Feats
  listWorldFeats: (worldId: string) =>
    fetchApi<WorkshopFeat[]>(`/workshop/worlds/${worldId}/feats`),
  getWorkshopFeat: (id: string) =>
    fetchApi<WorkshopFeat>(`/workshop/feats/${id}`),
  createWorldFeat: (worldId: string, data: CreateFeatRequest) =>
    fetchApi<WorkshopFeat>(`/workshop/worlds/${worldId}/feats`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateWorkshopFeat: (id: string, data: UpdateFeatRequest) =>
    fetchApi<WorkshopFeat>(`/workshop/feats/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  deleteWorkshopFeat: (id: string) =>
    fetchApi<void>(`/workshop/feats/${id}`, { method: "DELETE" }),

  // Base Entities (World-independent content library)
  listBaseCharacters: () =>
    fetchApi<BaseCharacter[]>("/workshop/base/characters"),
  createBaseCharacter: (data: CreateCharacterRequest) =>
    fetchApi<BaseCharacter>("/workshop/base/characters", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  listBaseRaces: () => fetchApi<BaseRace[]>("/workshop/base/races"),
  createBaseRace: (data: CreateRaceRequest) =>
    fetchApi<BaseRace>("/workshop/base/races", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  listBaseClasses: () => fetchApi<BaseClass[]>("/workshop/base/classes"),
  createBaseClass: (data: CreateClassRequest) =>
    fetchApi<BaseClass>("/workshop/base/classes", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  listBaseFactions: () => fetchApi<BaseFaction[]>("/workshop/base/factions"),
  createBaseFaction: (data: CreateFactionRequest) =>
    fetchApi<BaseFaction>("/workshop/base/factions", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  listBaseMonsters: () => fetchApi<BaseMonster[]>("/workshop/base/monsters"),
  createBaseMonster: (data: CreateMonsterRequest) =>
    fetchApi<BaseMonster>("/workshop/base/monsters", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  listBaseItems: () => fetchApi<BaseItem[]>("/workshop/base/items"),
  createBaseItem: (data: CreateItemRequest) =>
    fetchApi<BaseItem>("/workshop/base/items", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  listBaseSpells: () => fetchApi<BaseSpell[]>("/workshop/base/spells"),
  createBaseSpell: (data: CreateSpellRequest) =>
    fetchApi<BaseSpell>("/workshop/base/spells", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  listBaseFeats: () => fetchApi<BaseFeat[]>("/workshop/base/feats"),
  createBaseFeat: (data: CreateFeatRequest) =>
    fetchApi<BaseFeat>("/workshop/base/feats", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Image Studio
  generateImage: (data: ImageGenerationRequest) =>
    fetchApi<GeneratedImageResponse>("/image-studio", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  generateCustomImage: (data: CustomImageGenerationRequest) =>
    fetchApi<GeneratedImageResponse>("/image-studio/custom", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  removeBackground: (data: BackgroundRemovalRequest) =>
    fetchApi<GeneratedImageResponse>("/image-studio/background-removal", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  listGeneratedImages: (params?: {
    limit?: number;
    offset?: number;
    mode?: ImageGenerationMode;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.limit) searchParams.append("limit", String(params.limit));
    if (params?.offset) searchParams.append("offset", String(params.offset));
    if (params?.mode) searchParams.append("mode", params.mode);
    const query = searchParams.toString() ? `?${searchParams}` : "";
    return fetchApi<{ images: GeneratedImage[]; total: number }>(
      `/image-studio${query}`,
    );
  },
  getUserCredits: () => fetchApi<UserCredits>("/image-studio/credits"),
  getGeneratedImage: (id: string) =>
    fetchApi<GeneratedImage>(`/image-studio/${id}`),
  deleteGeneratedImage: (id: string) =>
    fetchApi<void>(`/image-studio/${id}`, { method: "DELETE" }),

  // Encounters
  startEncounter: (campaignId: string, data: StartEncounterRequest) =>
    fetchApi<EncounterStartResult>(
      `/campaigns/${campaignId}/encounters/start`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    ),
  getActiveEncounter: (campaignId: string) =>
    fetchApi<Encounter | null>(`/campaigns/${campaignId}/encounters/active`),
  endPlayerTurn: (campaignId: string, data: EndTurnRequest) =>
    fetchApi<Encounter>(`/campaigns/${campaignId}/encounters/end-turn`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  runNPCTurn: (campaignId: string, data: RunNPCTurnRequest) =>
    fetchApi<NPCTurnResult>(
      `/campaigns/${campaignId}/encounters/run-npc-turn`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    ),
  applyDamage: (campaignId: string, data: ApplyDamageRequest) =>
    fetchApi<Encounter>(`/campaigns/${campaignId}/encounters/apply-damage`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  healCombatant: (campaignId: string, data: HealRequest) =>
    fetchApi<Encounter>(`/campaigns/${campaignId}/encounters/heal`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  addCombatant: (campaignId: string, data: Combatant) =>
    fetchApi<Encounter>(`/campaigns/${campaignId}/encounters/add-combatant`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  removeCombatant: (campaignId: string, combatantId: string) =>
    fetchApi<Encounter>(
      `/campaigns/${campaignId}/encounters/combatants/${combatantId}`,
      { method: "DELETE" },
    ),
  endEncounter: (campaignId: string) =>
    fetchApi<Encounter>(`/campaigns/${campaignId}/encounters/end`, {
      method: "POST",
    }),

  // Party & Lobby
  joinCampaign: (inviteCode: string) =>
    fetchApi<JoinCampaignResult>("/campaigns/join", {
      method: "POST",
      body: JSON.stringify({ invite_code: inviteCode }),
    }),
  leaveCampaign: (campaignId: string) =>
    fetchApi<{ message: string }>(`/campaigns/${campaignId}/leave`, {
      method: "POST",
    }),
  kickMember: (campaignId: string, userId: string) =>
    fetchApi<KickMemberResult>(`/campaigns/${campaignId}/members/${userId}`, {
      method: "DELETE",
    }),
  selectCharacter: (campaignId: string, characterId: string) =>
    fetchApi<SelectCharacterResult>(
      `/campaigns/${campaignId}/select-character`,
      {
        method: "POST",
        body: JSON.stringify({ character_id: characterId }),
      },
    ),
  getLobby: (campaignId: string) =>
    fetchApi<LobbyResponse>(`/campaigns/${campaignId}/lobby`),
  regenerateInvite: (campaignId: string) =>
    fetchApi<RegenerateInviteResult>(
      `/campaigns/${campaignId}/regenerate-invite`,
      { method: "POST" },
    ),
  updateMemberRole: (
    campaignId: string,
    userId: string,
    role: "host" | "admin" | "player",
  ) =>
    fetchApi<{ user_id: string; campaign_id: string; new_role: string }>(
      `/campaigns/${campaignId}/members/${userId}/role?role=${role}`,
      { method: "PATCH" },
    ),
  getMyCampaigns: () =>
    fetchApi<UserCampaignMembership[]>("/campaigns/my-campaigns"),

  // Profile & Notifications
  getProfile: () => fetchApi<Profile>("/profile"),
  updateProfile: (data: ProfileUpdate) =>
    fetchApi<Profile>("/profile", {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  getNotifications: (unreadOnly = false, limit = 50) =>
    fetchApi<NotificationListResponse>(
      `/notifications?unread_only=${unreadOnly}&limit=${limit}`,
    ),
  getUnreadCount: () =>
    fetchApi<{ unread_count: number }>("/notifications/unread-count"),
  markNotificationRead: (notificationId: string) =>
    fetchApi<Notification>(`/notifications/${notificationId}/read`, {
      method: "POST",
    }),
  markAllNotificationsRead: () =>
    fetchApi<{ marked_read: number }>("/notifications/read-all", {
      method: "POST",
    }),
  deleteNotification: (notificationId: string) =>
    fetchApi<void>(`/notifications/${notificationId}`, { method: "DELETE" }),
};
