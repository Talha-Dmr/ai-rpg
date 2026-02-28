"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

interface CreateItemModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: {
    name: string;
    type: string;
    description?: string;
    rarity?: string;
  }) => Promise<void>;
  className?: string;
}

const itemTypes = [
  "Weapon",
  "Armor",
  "Potion",
  "Scroll",
  "Wand",
  "Ring",
  "Rod",
  "Staff",
  "Wondrous Item",
  "Ammunition",
  "Adventuring Gear",
  "Tool",
];

const rarities = [
  "Common",
  "Uncommon",
  "Rare",
  "Very Rare",
  "Legendary",
  "Artifact",
];

export function CreateItemModal({
  open,
  onOpenChange,
  onSubmit,
  className,
}: CreateItemModalProps) {
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [type, setType] = React.useState("weapon");
  const [rarity, setRarity] = React.useState("common");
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
        type,
        description: description.trim() || undefined,
        rarity,
      });
      setName("");
      setDescription("");
      setType("weapon");
      setRarity("common");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create item");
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
        <h2 className="text-xl font-semibold text-foreground mb-2">Add Item</h2>
        <p className="text-sm text-foreground-muted mb-6">
          Create a new item for your world.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="item-name"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Name <span className="text-destructive">*</span>
              </label>
              <input
                id="item-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Item name..."
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-ring"
                autoFocus
                disabled={loading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="item-type"
                  className="block text-sm font-medium text-foreground mb-1.5"
                >
                  Type <span className="text-destructive">*</span>
                </label>
                <select
                  id="item-type"
                  value={type}
                  onChange={(e) => setType(e.target.value.toLowerCase())}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled={loading}
                >
                  {itemTypes.map((t) => (
                    <option key={t} value={t.toLowerCase()}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="item-rarity"
                  className="block text-sm font-medium text-foreground mb-1.5"
                >
                  Rarity
                </label>
                <select
                  id="item-rarity"
                  value={rarity}
                  onChange={(e) => setRarity(e.target.value.toLowerCase())}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled={loading}
                >
                  {rarities.map((r) => (
                    <option key={r} value={r.toLowerCase()}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="item-desc"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Description
              </label>
              <textarea
                id="item-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe this item..."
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
                Add Item
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
