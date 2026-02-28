"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

interface CreateSpellModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: {
    name: string;
    description?: string;
    level?: number;
    school?: string;
  }) => Promise<void>;
  className?: string;
}

const spellSchools = [
  "Abjuration",
  "Conjuration",
  "Divination",
  "Enchantment",
  "Evocation",
  "Illusion",
  "Necromancy",
  "Transmutation",
];

const spellLevels = [
  { label: "Cantrip", value: 0 },
  { label: "1st Level", value: 1 },
  { label: "2nd Level", value: 2 },
  { label: "3rd Level", value: 3 },
  { label: "4th Level", value: 4 },
  { label: "5th Level", value: 5 },
  { label: "6th Level", value: 6 },
  { label: "7th Level", value: 7 },
  { label: "8th Level", value: 8 },
  { label: "9th Level", value: 9 },
];

export function CreateSpellModal({
  open,
  onOpenChange,
  onSubmit,
  className,
}: CreateSpellModalProps) {
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [level, setLevel] = React.useState(0);
  const [school, setSchool] = React.useState("evocation");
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
        description: description.trim() || undefined,
        level,
        school,
      });
      setName("");
      setDescription("");
      setLevel(0);
      setSchool("evocation");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create spell");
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
          Add Spell
        </h2>
        <p className="text-sm text-foreground-muted mb-6">
          Create a new spell for your world.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="spell-name"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Name <span className="text-destructive">*</span>
              </label>
              <input
                id="spell-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Spell name..."
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-ring"
                autoFocus
                disabled={loading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="spell-level"
                  className="block text-sm font-medium text-foreground mb-1.5"
                >
                  Level
                </label>
                <select
                  id="spell-level"
                  value={level}
                  onChange={(e) => setLevel(parseInt(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled={loading}
                >
                  {spellLevels.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="spell-school"
                  className="block text-sm font-medium text-foreground mb-1.5"
                >
                  School
                </label>
                <select
                  id="spell-school"
                  value={school}
                  onChange={(e) => setSchool(e.target.value.toLowerCase())}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled={loading}
                >
                  {spellSchools.map((s) => (
                    <option key={s} value={s.toLowerCase()}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="spell-desc"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Description
              </label>
              <textarea
                id="spell-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe this spell..."
                rows={3}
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
                Add Spell
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
