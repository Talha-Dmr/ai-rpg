"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

interface CreateFactionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: {
    name: string;
    description?: string;
    type?: string;
    leader?: string;
  }) => Promise<void>;
  className?: string;
}

const factionTypes = [
  "Organization",
  "Religion",
  "Government",
  "Guild",
  "Military",
  "Cult",
  "Merchant House",
  "Secret Society",
];

export function CreateFactionModal({
  open,
  onOpenChange,
  onSubmit,
  className,
}: CreateFactionModalProps) {
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [type, setType] = React.useState("organization");
  const [leader, setLeader] = React.useState("");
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
        type,
        leader: leader.trim() || undefined,
      });
      setName("");
      setDescription("");
      setType("organization");
      setLeader("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create faction");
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
          Add Faction
        </h2>
        <p className="text-sm text-foreground-muted mb-6">
          Create a new faction or organization in your world.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="faction-name"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Name <span className="text-destructive">*</span>
              </label>
              <input
                id="faction-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Faction name..."
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-ring"
                autoFocus
                disabled={loading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="faction-type"
                  className="block text-sm font-medium text-foreground mb-1.5"
                >
                  Type
                </label>
                <select
                  id="faction-type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled={loading}
                >
                  {factionTypes.map((t) => (
                    <option key={t} value={t.toLowerCase()}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="faction-leader"
                  className="block text-sm font-medium text-foreground mb-1.5"
                >
                  Leader
                </label>
                <input
                  id="faction-leader"
                  type="text"
                  value={leader}
                  onChange={(e) => setLeader(e.target.value)}
                  placeholder="Leader name..."
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="faction-desc"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Description
              </label>
              <textarea
                id="faction-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe this faction..."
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
                Add Faction
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
