"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  model: string;
  type: "text-to-image" | "image-to-image" | "combine" | "remove-bg";
  createdAt: string;
}

interface RecentGenerationsProps {
  images?: GeneratedImage[];
  onSelect?: (image: GeneratedImage) => void;
  className?: string;
}

const mockImages: GeneratedImage[] = [
  {
    id: "1",
    url: "",
    prompt: "A majestic dragon perched on a mountain peak at sunset",
    model: "Sana",
    type: "text-to-image",
    createdAt: "2 hours ago",
  },
  {
    id: "2",
    url: "",
    prompt: "Mystical forest with glowing mushrooms",
    model: "FLUX Dev",
    type: "text-to-image",
    createdAt: "Yesterday",
  },
  {
    id: "3",
    url: "",
    prompt: "Cyberpunk city street at night",
    model: "Sana",
    type: "text-to-image",
    createdAt: "3 days ago",
  },
];

function getTypeBadgeVariant(
  type: GeneratedImage["type"],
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

export function RecentGenerations({
  images = mockImages,
  onSelect,
  className,
}: RecentGenerationsProps) {
  return (
    <div className={cn("space-y-3", className)}>
      <h3 className="text-sm font-medium text-foreground">
        Recent Generations
      </h3>

      {images.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-sm text-foreground-muted">
            No images generated yet. Create your first image!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {images.map((image) => (
            <Card
              key={image.id}
              variant="default"
              padding="none"
              hover
              className="cursor-pointer overflow-hidden group"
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
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <p className="text-xs text-white text-center px-2 line-clamp-3">
                    {image.prompt}
                  </p>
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
                    {image.model}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
