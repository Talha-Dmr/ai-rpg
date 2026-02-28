"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { api, supabase } from "@/lib/api-client";

// D&D 5e standard options
const RACES = [
  "Human",
  "Elf",
  "Dwarf",
  "Halfling",
  "Dragonborn",
  "Gnome",
  "Half-Elf",
  "Half-Orc",
  "Tiefling",
  "Aasimar",
  "Goliath",
  "Firbolg",
  "Kenku",
  "Tabaxi",
  "Tortle",
  "Aarakocra",
  "Genasi",
];

const CLASSES = [
  "Barbarian",
  "Bard",
  "Cleric",
  "Druid",
  "Fighter",
  "Monk",
  "Paladin",
  "Ranger",
  "Rogue",
  "Sorcerer",
  "Warlock",
  "Wizard",
];

// D&D 5e alignments
const ALIGNMENTS = [
  "Lawful Good",
  "Neutral Good",
  "Chaotic Good",
  "Lawful Neutral",
  "True Neutral",
  "Chaotic Neutral",
  "Lawful Evil",
  "Neutral Evil",
  "Chaotic Evil",
];

// Common pronoun options
const PRONOUN_OPTIONS = ["he/him", "she/her", "they/them", "it/its", "other"];

// Standard array for stats
const STANDARD_ARRAY = {
  str: 15,
  dex: 14,
  con: 13,
  int: 12,
  wis: 10,
  cha: 8,
};

interface CreateCharacterModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  campaignId: string;
  onSuccess?: (character: {
    id: string;
    name: string;
    race: string;
    class: string;
  }) => void;
}

export function CreateCharacterModal({
  open,
  onOpenChange,
  campaignId,
  onSuccess,
}: CreateCharacterModalProps) {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [race, setRace] = React.useState("Human");
  const [charClass, setCharClass] = React.useState("Fighter");
  const [pronouns, setPronouns] = React.useState("");
  const [customPronouns, setCustomPronouns] = React.useState("");
  const [briefDescription, setBriefDescription] = React.useState("");
  const [alignment, setAlignment] = React.useState("True Neutral");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Check if user is authenticated
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        setError("Please log in to create a character");
        setTimeout(() => router.push("/auth/login"), 1500);
        return;
      }
      // Calculate HP based on class (simplified - d10 hit die for fighters)
      const hitDie: Record<string, number> = {
        Barbarian: 12,
        Fighter: 10,
        Paladin: 10,
        Ranger: 10,
        Bard: 8,
        Cleric: 8,
        Druid: 8,
        Monk: 8,
        Rogue: 8,
        Warlock: 8,
        Sorcerer: 6,
        Wizard: 6,
      };
      const hitDieValue = hitDie[charClass] || 8;
      const conMod = Math.floor((STANDARD_ARRAY.con - 10) / 2);
      const maxHp = hitDieValue + conMod;

      const character = await api.createCharacter({
        campaign_id: campaignId,
        name: name.trim(),
        race,
        class: charClass,
        level: 1,
        stats: STANDARD_ARRAY,
        hp: maxHp,
        max_hp: maxHp,
        ac: 10 + Math.floor((STANDARD_ARRAY.dex - 10) / 2), // Base AC + dex mod
        speed: 30,
        initiative: Math.floor((STANDARD_ARRAY.dex - 10) / 2),
        proficiency_bonus: 2,
        // Roleplay fields
        pronouns:
          pronouns === "other"
            ? customPronouns.trim() || undefined
            : pronouns || undefined,
        brief_description: briefDescription.trim() || undefined,
        alignment,
        // Game mechanics
        xp: 0,
        hit_dice_available: 1, // Level 1 = 1 hit die
      });

      onSuccess?.({
        id: character.id,
        name: character.name,
        race: character.race || race,
        class: character.class || charClass,
      });

      // Reset form
      setName("");
      setRace("Human");
      setCharClass("Fighter");
      setPronouns("");
      setCustomPronouns("");
      setBriefDescription("");
      setAlignment("True Neutral");
      onOpenChange(false);
    } catch (err) {
      console.error("Character creation error:", err);
      if (err instanceof TypeError && err.message === "Failed to fetch") {
        setError(
          "Cannot connect to server. Please check if the API is running.",
        );
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to create character. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={() => onOpenChange(false)}
      />

      {/* Modal Content */}
      <div className="relative z-10 w-full max-w-md bg-surface rounded-xl border border-border shadow-lg">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Create Character
            </h2>
            <p className="text-sm text-foreground-muted">
              Create a new character for this campaign
            </p>
          </div>
          <button
            onClick={() => onOpenChange(false)}
            className="rounded-lg p-1.5 text-foreground-muted hover:text-foreground hover:bg-secondary transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {error && (
            <div className="text-sm text-red-500 bg-red-500/10 p-3 rounded-md">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label
              htmlFor="character-name"
              className="text-sm font-medium text-foreground"
            >
              Name
            </label>
            <input
              id="character-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter character name"
              disabled={loading}
              className="w-full h-10 px-3 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="character-race"
              className="text-sm font-medium text-foreground"
            >
              Race
            </label>
            <select
              id="character-race"
              value={race}
              onChange={(e) => setRace(e.target.value)}
              disabled={loading}
              className="w-full h-10 px-3 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {RACES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="character-class"
              className="text-sm font-medium text-foreground"
            >
              Class
            </label>
            <select
              id="character-class"
              value={charClass}
              onChange={(e) => setCharClass(e.target.value)}
              disabled={loading}
              className="w-full h-10 px-3 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {CLASSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Roleplay Fields */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <label
                htmlFor="character-pronouns"
                className="text-sm font-medium text-foreground"
              >
                Pronouns
              </label>
              <select
                id="character-pronouns"
                value={pronouns}
                onChange={(e) => setPronouns(e.target.value)}
                disabled={loading}
                className="w-full h-10 px-3 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select...</option>
                {PRONOUN_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="character-alignment"
                className="text-sm font-medium text-foreground"
              >
                Alignment
              </label>
              <select
                id="character-alignment"
                value={alignment}
                onChange={(e) => setAlignment(e.target.value)}
                disabled={loading}
                className="w-full h-10 px-3 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {ALIGNMENTS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {pronouns === "other" && (
            <div className="space-y-2">
              <label
                htmlFor="custom-pronouns"
                className="text-sm font-medium text-foreground"
              >
                Custom Pronouns
              </label>
              <input
                id="custom-pronouns"
                type="text"
                value={customPronouns}
                onChange={(e) => setCustomPronouns(e.target.value)}
                placeholder="e.g., xe/xem"
                disabled={loading}
                className="w-full h-10 px-3 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          )}

          <div className="space-y-2">
            <label
              htmlFor="character-description"
              className="text-sm font-medium text-foreground"
            >
              Brief Description
              <span className="text-foreground-subtle font-normal ml-1">
                ({briefDescription.length}/200)
              </span>
            </label>
            <textarea
              id="character-description"
              value={briefDescription}
              onChange={(e) =>
                setBriefDescription(e.target.value.slice(0, 200))
              }
              placeholder="A short description of your character's appearance and demeanor..."
              disabled={loading}
              rows={2}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
          </div>

          <div className="pt-2">
            <p className="text-xs text-foreground-muted mb-2">
              Stats (Standard Array)
            </p>
            <div className="grid grid-cols-6 gap-2 text-center text-xs">
              <div className="p-2 bg-secondary rounded">
                <div className="font-bold">STR</div>
                <div>{STANDARD_ARRAY.str}</div>
              </div>
              <div className="p-2 bg-secondary rounded">
                <div className="font-bold">DEX</div>
                <div>{STANDARD_ARRAY.dex}</div>
              </div>
              <div className="p-2 bg-secondary rounded">
                <div className="font-bold">CON</div>
                <div>{STANDARD_ARRAY.con}</div>
              </div>
              <div className="p-2 bg-secondary rounded">
                <div className="font-bold">INT</div>
                <div>{STANDARD_ARRAY.int}</div>
              </div>
              <div className="p-2 bg-secondary rounded">
                <div className="font-bold">WIS</div>
                <div>{STANDARD_ARRAY.wis}</div>
              </div>
              <div className="p-2 bg-secondary rounded">
                <div className="font-bold">CHA</div>
                <div>{STANDARD_ARRAY.cha}</div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !name.trim()}>
              {loading ? "Creating..." : "Create Character"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
