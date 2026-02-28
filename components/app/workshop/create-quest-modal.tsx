"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

interface CreateQuestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: {
    title: string;
    description?: string;
    is_main?: boolean;
    min_level?: number;
  }) => Promise<void>;
  className?: string;
}

export function CreateQuestModal({
  open,
  onOpenChange,
  onSubmit,
  className,
}: CreateQuestModalProps) {
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [isMain, setIsMain] = React.useState(false);
  const [minLevel, setMinLevel] = React.useState(1);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    setError(null);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim() || undefined,
        is_main: isMain,
        min_level: minLevel,
      });
      setTitle("");
      setDescription("");
      setIsMain(false);
      setMinLevel(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create quest");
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
          Add Quest
        </h2>
        <p className="text-sm text-foreground-muted mb-6">
          Create a quest template for adventures in your world.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="quest-title"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Title <span className="text-destructive">*</span>
              </label>
              <input
                id="quest-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Quest title..."
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-ring"
                autoFocus
                disabled={loading}
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <input
                  id="quest-main"
                  type="checkbox"
                  checked={isMain}
                  onChange={(e) => setIsMain(e.target.checked)}
                  className="w-4 h-4 rounded border-border bg-background"
                  disabled={loading}
                />
                <label htmlFor="quest-main" className="text-sm text-foreground">
                  Main Quest
                </label>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="quest-level"
                  className="text-sm text-foreground"
                >
                  Min Level:
                </label>
                <input
                  id="quest-level"
                  type="number"
                  min={1}
                  max={20}
                  value={minLevel}
                  onChange={(e) => setMinLevel(parseInt(e.target.value) || 1)}
                  className="w-16 px-2 py-1 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="quest-desc"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Description
              </label>
              <textarea
                id="quest-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe this quest..."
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
                disabled={!title.trim()}
                className="flex-1"
              >
                Add Quest
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
