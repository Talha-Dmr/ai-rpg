"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

interface CreateCharacterModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: {
    name: string;
    race?: string;
    class?: string;
    level?: number;
    description?: string;
  }) => Promise<void>;
  className?: string;
}

const races = [
  "Human",
  "Elf",
  "Dwarf",
  "Halfling",
  "Gnome",
  "Half-Orc",
  "Tiefling",
  "Dragonborn",
  "Half-Elf",
];

const classes = [
  "Fighter",
  "Wizard",
  "Rogue",
  "Cleric",
  "Barbarian",
  "Bard",
  "Druid",
  "Monk",
  "Paladin",
  "Ranger",
  "Sorcerer",
  "Warlock",
];

export function CreateCharacterModal({
  open,
  onOpenChange,
  onSubmit,
  className,
}: CreateCharacterModalProps) {
  const [name, setName] = React.useState("");
  const [race, setRace] = React.useState("");
  const [charClass, setCharClass] = React.useState("");
  const [level, setLevel] = React.useState(1);
  const [description, setDescription] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setError(null);
    try {
      await onSubmit({
        name: name.trim(),
        race: race || undefined,
        class: charClass || undefined,
        level,
        description: description.trim() || undefined,
      });
      // Reset form on success
      setName("");
      setRace("");
      setCharClass("");
      setLevel(1);
      setDescription("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create character",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setError(null);
      onOpenChange(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />
      <div
        className={cn(
          "relative z-10 w-full max-w-lg rounded-xl bg-surface border border-border p-6 shadow-xl",
          "animate-slide-up",
          className,
        )}
      >
        <h2 className="text-xl font-semibold text-foreground mb-2">
          Add Character
        </h2>
        <p className="text-sm text-foreground-muted mb-6">
          Add a new character template to this world.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="char-name"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Name <span className="text-destructive">*</span>
              </label>
              <input
                id="char-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Character name..."
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-ring"
                autoFocus
                disabled={loading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="char-race"
                  className="block text-sm font-medium text-foreground mb-1.5"
                >
                  Race
                </label>
                <select
                  id="char-race"
                  value={race}
                  onChange={(e) => setRace(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled={loading}
                >
                  <option value="">Select race...</option>
                  {races.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="char-class"
                  className="block text-sm font-medium text-foreground mb-1.5"
                >
                  Class
                </label>
                <select
                  id="char-class"
                  value={charClass}
                  onChange={(e) => setCharClass(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled={loading}
                >
                  <option value="">Select class...</option>
                  {classes.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="char-level"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Level
              </label>
              <input
                id="char-level"
                type="number"
                min={1}
                max={20}
                value={level}
                onChange={(e) => setLevel(parseInt(e.target.value) || 1)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                disabled={loading}
              />
            </div>

            <div>
              <label
                htmlFor="char-desc"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Brief Description
              </label>
              <textarea
                id="char-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="A brief description of this character..."
                rows={2}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                disabled={loading}
              />
            </div>

            {error && (
              <div className="rounded-lg bg-destructive/10 text-destructive p-3 text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={handleClose}
                className="flex-1"
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                loading={loading}
                disabled={!name.trim()}
                className="flex-1"
              >
                Add Character
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
