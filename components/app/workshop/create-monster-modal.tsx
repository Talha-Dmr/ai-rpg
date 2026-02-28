"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

interface CreateMonsterModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: {
    name: string;
    description?: string;
    size?: string;
    type?: string;
    challenge_rating?: string;
  }) => Promise<void>;
  className?: string;
}

const monsterSizes = ["Tiny", "Small", "Medium", "Large", "Huge", "Gargantuan"];

const monsterTypes = [
  "Aberration",
  "Beast",
  "Celestial",
  "Construct",
  "Dragon",
  "Elemental",
  "Fey",
  "Fiend",
  "Giant",
  "Humanoid",
  "Monstrosity",
  "Ooze",
  "Plant",
  "Undead",
];

const challengeRatings = [
  "0",
  "1/8",
  "1/4",
  "1/2",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "20",
  "21",
  "22",
  "23",
  "24",
  "25",
  "26",
  "27",
  "28",
  "29",
  "30",
];

export function CreateMonsterModal({
  open,
  onOpenChange,
  onSubmit,
  className,
}: CreateMonsterModalProps) {
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [size, setSize] = React.useState("medium");
  const [type, setType] = React.useState("humanoid");
  const [cr, setCr] = React.useState("0");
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
        size,
        type,
        challenge_rating: cr,
      });
      setName("");
      setDescription("");
      setSize("medium");
      setType("humanoid");
      setCr("0");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create monster");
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
          Add Monster
        </h2>
        <p className="text-sm text-foreground-muted mb-6">
          Create a new monster or NPC for your world.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="monster-name"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Name <span className="text-destructive">*</span>
              </label>
              <input
                id="monster-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Monster name..."
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-ring"
                autoFocus
                disabled={loading}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="monster-size"
                  className="block text-sm font-medium text-foreground mb-1.5"
                >
                  Size
                </label>
                <select
                  id="monster-size"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled={loading}
                >
                  {monsterSizes.map((s) => (
                    <option key={s} value={s.toLowerCase()}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="monster-type"
                  className="block text-sm font-medium text-foreground mb-1.5"
                >
                  Type
                </label>
                <select
                  id="monster-type"
                  value={type}
                  onChange={(e) => setType(e.target.value.toLowerCase())}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled={loading}
                >
                  {monsterTypes.map((t) => (
                    <option key={t} value={t.toLowerCase()}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="monster-cr"
                  className="block text-sm font-medium text-foreground mb-1.5"
                >
                  CR
                </label>
                <select
                  id="monster-cr"
                  value={cr}
                  onChange={(e) => setCr(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled={loading}
                >
                  {challengeRatings.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="monster-desc"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Description
              </label>
              <textarea
                id="monster-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe this monster..."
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
                Add Monster
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
