"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Trash2, ExternalLink } from "lucide-react";
import type { ImageGenerationMode } from "@/lib/api-client";

interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  model: string;
  type: ImageGenerationMode;
  createdAt: string;
}

interface RecentGenerationsProps {
  images?: GeneratedImage[];
  loading?: boolean;
  onSelect?: (image: GeneratedImage) => void;
  onDelete?: (id: string) => void;
  className?: string;
}

function getTypeBadgeVariant(
  type: ImageGenerationMode,
): "default" | "secondary" | "outline" {
  switch (type) {
    case "text-to-image":
      return "default";
    case "image-to-image":
      return "secondary";
    case "combine":
      return "outline";
    case "remove-bg":
      return "outline";
    default:
      return "secondary";
  }
}

function getModelDisplayName(model: string): string {
  if (model === "gemini") return "Gemini";
  if (model === "background-removal") return "BG Remove";
  return model;
}

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export function RecentGenerations({
  images = [],
  loading = false,
  onSelect,
  onDelete,
  className,
}: RecentGenerationsProps) {
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setDeletingId(id);
    try {
      await onDelete?.(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className={cn("space-y-3", className)}>
      <h3 className="text-sm font-medium text-foreground">
        Recent Generations
      </h3>

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : images.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-sm text-foreground-muted">
            No images generated yet. Create your first image!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {images.map((image) => (
            <Card
              key={image.id}
              variant="default"
              padding="none"
              hover
              className="cursor-pointer overflow-hidden group relative"
              onClick={() => onSelect?.(image)}
            >
              {/* Image Preview */}
              <div className="relative aspect-square bg-secondary">
                {image.url ? (
                  <img
                    src={image.url}
                    alt={image.prompt}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-foreground-subtle">
                    <span className="text-2xl opacity-50">IMG</span>
                  </div>
                )}

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2">
                  <p className="text-xs text-white text-center line-clamp-3 mb-2">
                    {image.prompt}
                  </p>
                  <div className="flex gap-2">
                    {image.url && (
                      <a
                        href={image.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-1.5 rounded bg-white/20 hover:bg-white/30 transition-colors"
                      >
                        <ExternalLink className="h-3.5 w-3.5 text-white" />
                      </a>
                    )}
                    {onDelete && (
                      <button
                        onClick={(e) => handleDelete(e, image.id)}
                        disabled={deletingId === image.id}
                        className="p-1.5 rounded bg-red-500/20 hover:bg-red-500/30 transition-colors"
                      >
                        {deletingId === image.id ? (
                          <Loader2 className="h-3.5 w-3.5 text-red-400 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5 text-red-400" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Info */}
              <div className="p-2 space-y-1">
                <div className="flex items-center justify-between">
                  <Badge
                    variant={getTypeBadgeVariant(image.type)}
                    className="text-xs"
                  >
                    {image.type.replace("-", " ")}
                  </Badge>
                  <span className="text-xs text-foreground-subtle">
                    {getModelDisplayName(image.model)}
                  </span>
                </div>
                <p className="text-xs text-foreground-subtle">
                  {formatRelativeTime(image.createdAt)}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
