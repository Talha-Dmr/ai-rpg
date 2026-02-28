"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { api } from "@/lib/api-client";
import { Character } from "@/lib/api-client";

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

interface EditCharacterModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  character: Character | null;
  onSuccess?: (character: Character) => void;
}

export function EditCharacterModal({
  open,
  onOpenChange,
  character,
  onSuccess,
}: EditCharacterModalProps) {
  const [pronouns, setPronouns] = React.useState("");
  const [customPronouns, setCustomPronouns] = React.useState("");
  const [aliases, setAliases] = React.useState("");
  const [briefDescription, setBriefDescription] = React.useState("");
  const [appearance, setAppearance] = React.useState("");
  const [personality, setPersonality] = React.useState("");
  const [mannerisms, setMannerisms] = React.useState("");
  const [backstory, setBackstory] = React.useState("");
  const [alignment, setAlignment] = React.useState("True Neutral");
  const [xp, setXp] = React.useState(0);
  const [hitDiceAvailable, setHitDiceAvailable] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Load character data when modal opens
  React.useEffect(() => {
    if (character && open) {
      // Handle pronouns - check if it's a preset or custom
      const pronounValue = character.pronouns || "";
      if (pronounValue && !PRONOUN_OPTIONS.includes(pronounValue)) {
        setPronouns("other");
        setCustomPronouns(pronounValue);
      } else {
        setPronouns(pronounValue);
        setCustomPronouns("");
      }

      setAliases(character.aliases || "");
      setBriefDescription(character.brief_description || "");
      setAppearance(character.appearance || "");
      setPersonality(character.personality || "");
      setMannerisms(character.mannerisms || "");
      setBackstory(character.backstory || "");
      setAlignment(character.alignment || "True Neutral");
      setXp(character.xp ?? 0);
      setHitDiceAvailable(character.hit_dice_available ?? character.level);
    }
  }, [character, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!character) return;

    setLoading(true);
    setError(null);

    try {
      const updatedCharacter = await api.updateCharacter(character.id, {
        pronouns:
          pronouns === "other"
            ? customPronouns.trim() || undefined
            : pronouns || undefined,
        aliases: aliases.trim() || undefined,
        brief_description: briefDescription.trim() || undefined,
        appearance: appearance.trim() || undefined,
        personality: personality.trim() || undefined,
        mannerisms: mannerisms.trim() || undefined,
        backstory: backstory.trim() || undefined,
        alignment,
        xp,
        hit_dice_available: hitDiceAvailable,
      });

      onSuccess?.(updatedCharacter);
      onOpenChange(false);
    } catch (err) {
      console.error("Character update error:", err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to update character. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!open || !character) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={() => onOpenChange(false)}
      />

      {/* Modal Content */}
      <div className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto bg-surface rounded-xl border border-border shadow-lg">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between p-4 border-b border-border bg-surface">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Edit Character
            </h2>
            <p className="text-sm text-foreground-muted">
              {character.name} - Level {character.level} {character.race}{" "}
              {character.class}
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

          {/* Identity Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-medium text-foreground-muted uppercase tracking-wide">
              Identity
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Pronouns
                </label>
                <select
                  value={pronouns}
                  onChange={(e) => setPronouns(e.target.value)}
                  disabled={loading}
                  className="w-full h-10 px-3 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">None</option>
                  {PRONOUN_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Alignment
                </label>
                <select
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
                <label className="text-sm font-medium text-foreground">
                  Custom Pronouns
                </label>
                <input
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
              <label className="text-sm font-medium text-foreground">
                Aliases
                <span className="text-foreground-subtle font-normal ml-1">
                  (other names)
                </span>
              </label>
              <input
                type="text"
                value={aliases}
                onChange={(e) => setAliases(e.target.value)}
                placeholder="Nicknames, titles, etc."
                disabled={loading}
                className="w-full h-10 px-3 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          {/* Description Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-medium text-foreground-muted uppercase tracking-wide">
              Description
            </h3>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Brief Description
                <span className="text-foreground-subtle font-normal ml-1">
                  ({briefDescription.length}/200)
                </span>
              </label>
              <textarea
                value={briefDescription}
                onChange={(e) =>
                  setBriefDescription(e.target.value.slice(0, 200))
                }
                placeholder="A short summary of your character..."
                disabled={loading}
                rows={2}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Appearance
                <span className="text-foreground-subtle font-normal ml-1">
                  ({appearance.length}/500)
                </span>
              </label>
              <textarea
                value={appearance}
                onChange={(e) => setAppearance(e.target.value.slice(0, 500))}
                placeholder="Physical description, clothing, distinctive features..."
                disabled={loading}
                rows={3}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>
          </div>

          {/* Personality Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-medium text-foreground-muted uppercase tracking-wide">
              Personality
            </h3>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Personality Traits
                <span className="text-foreground-subtle font-normal ml-1">
                  ({personality.length}/500)
                </span>
              </label>
              <textarea
                value={personality}
                onChange={(e) => setPersonality(e.target.value.slice(0, 500))}
                placeholder="Personality traits, ideals, bonds, flaws..."
                disabled={loading}
                rows={3}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Mannerisms
                <span className="text-foreground-subtle font-normal ml-1">
                  ({mannerisms.length}/300)
                </span>
              </label>
              <textarea
                value={mannerisms}
                onChange={(e) => setMannerisms(e.target.value.slice(0, 300))}
                placeholder="Habits, speech patterns, quirks..."
                disabled={loading}
                rows={2}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>
          </div>

          {/* Backstory Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-medium text-foreground-muted uppercase tracking-wide">
              Backstory
            </h3>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Backstory
                <span className="text-foreground-subtle font-normal ml-1">
                  ({backstory.length}/2000)
                </span>
              </label>
              <textarea
                value={backstory}
                onChange={(e) => setBackstory(e.target.value.slice(0, 2000))}
                placeholder="Your character's history, origins, and experiences..."
                disabled={loading}
                rows={5}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>
          </div>

          {/* Game Mechanics Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-medium text-foreground-muted uppercase tracking-wide">
              Game Mechanics
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  XP
                </label>
                <input
                  type="number"
                  value={xp}
                  onChange={(e) =>
                    setXp(Math.max(0, parseInt(e.target.value) || 0))
                  }
                  disabled={loading}
                  min={0}
                  className="w-full h-10 px-3 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Hit Dice Available
                </label>
                <input
                  type="number"
                  value={hitDiceAvailable}
                  onChange={(e) =>
                    setHitDiceAvailable(
                      Math.max(0, parseInt(e.target.value) || 0),
                    )
                  }
                  disabled={loading}
                  min={0}
                  max={character.level}
                  className="w-full h-10 px-3 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 sticky bottom-0 bg-surface pb-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
