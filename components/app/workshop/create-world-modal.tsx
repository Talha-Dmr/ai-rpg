"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

interface CreateWorldModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: {
    name: string;
    description?: string;
    theme?: string;
  }) => Promise<void>;
  className?: string;
}

const themes = [
  { value: "fantasy", label: "Fantasy" },
  { value: "dark_fantasy", label: "Dark Fantasy" },
  { value: "high_fantasy", label: "High Fantasy" },
  { value: "low_fantasy", label: "Low Fantasy" },
  { value: "epic_fantasy", label: "Epic Fantasy" },
  { value: "scifi", label: "Sci-Fi" },
  { value: "cyberpunk", label: "Cyberpunk" },
  { value: "space_opera", label: "Space Opera" },
  { value: "post_apocalyptic", label: "Post-Apocalyptic" },
  { value: "steampunk", label: "Steampunk" },
  { value: "horror", label: "Horror" },
  { value: "lovecraftian", label: "Lovecraftian" },
  { value: "gothic", label: "Gothic" },
  { value: "modern", label: "Modern" },
  { value: "historical", label: "Historical" },
  { value: "western", label: "Western" },
];

export function CreateWorldModal({
  open,
  onOpenChange,
  onSubmit,
  className,
}: CreateWorldModalProps) {
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [theme, setTheme] = React.useState("fantasy");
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
        theme,
      });
      // Reset form on success
      setName("");
      setDescription("");
      setTheme("fantasy");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create world");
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
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div
        className={cn(
          "relative z-10 w-full max-w-lg rounded-xl bg-surface border border-border p-6 shadow-xl",
          "animate-slide-up",
          className,
        )}
      >
        <h2 className="text-xl font-semibold text-foreground mb-2">
          Create New World
        </h2>
        <p className="text-sm text-foreground-muted mb-6">
          Create a template world to organize your characters, areas, lore, and
          quests.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            {/* Name */}
            <div>
              <label
                htmlFor="world-name"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                World Name <span className="text-destructive">*</span>
              </label>
              <input
                id="world-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter world name..."
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-ring"
                autoFocus
                disabled={loading}
              />
            </div>

            {/* Theme */}
            <div>
              <label
                htmlFor="world-theme"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Theme
              </label>
              <select
                id="world-theme"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                disabled={loading}
              >
                {themes.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="world-description"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Description
              </label>
              <textarea
                id="world-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your world..."
                rows={3}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                disabled={loading}
              />
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-lg bg-destructive/10 text-destructive p-3 text-sm">
                {error}
              </div>
            )}

            {/* Actions */}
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
                Create World
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
