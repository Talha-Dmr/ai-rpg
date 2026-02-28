"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

interface CreatePageModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: {
    title: string;
    category?: string;
    content?: string;
  }) => Promise<void>;
  className?: string;
}

const categories = [
  "History",
  "Culture",
  "Religion",
  "Magic",
  "Politics",
  "Geography",
  "Bestiary",
  "Legends",
  "Organizations",
  "Items",
  "Other",
];

export function CreatePageModal({
  open,
  onOpenChange,
  onSubmit,
  className,
}: CreatePageModalProps) {
  const [title, setTitle] = React.useState("");
  const [category, setCategory] = React.useState("lore");
  const [content, setContent] = React.useState("");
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
        category,
        content: content.trim() || undefined,
      });
      setTitle("");
      setCategory("lore");
      setContent("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create page");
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
          Add Lore Page
        </h2>
        <p className="text-sm text-foreground-muted mb-6">
          Document your world&apos;s history, cultures, and more.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="page-title"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Title <span className="text-destructive">*</span>
              </label>
              <input
                id="page-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Page title..."
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-ring"
                autoFocus
                disabled={loading}
              />
            </div>

            <div>
              <label
                htmlFor="page-category"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Category
              </label>
              <select
                id="page-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                disabled={loading}
              >
                {categories.map((c) => (
                  <option key={c} value={c.toLowerCase()}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="page-content"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Content
              </label>
              <textarea
                id="page-content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your lore here..."
                rows={5}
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
                Add Page
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
