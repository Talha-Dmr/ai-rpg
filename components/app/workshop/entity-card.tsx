"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Play, Pencil } from "lucide-react";

interface EntityCardProps {
  id: string;
  type:
    | "world"
    | "character"
    | "race"
    | "class"
    | "faction"
    | "monster"
    | "item"
    | "spell"
    | "feat";
  title: string;
  description?: string;
  image?: string;
  theme?: string;
  lastUpdated?: string;
  className?: string;
}

const typeColors: Record<EntityCardProps["type"], string> = {
  world: "bg-purple-500",
  character: "bg-blue-500",
  race: "bg-green-500",
  class: "bg-orange-500",
  faction: "bg-red-500",
  monster: "bg-gray-500",
  item: "bg-yellow-500",
  spell: "bg-pink-500",
  feat: "bg-cyan-500",
};

export function EntityCard({
  id,
  type,
  title,
  description,
  image,
  theme,
  lastUpdated,
  className,
}: EntityCardProps) {
  return (
    <Card
      variant="default"
      padding="none"
      hover
      className={cn("overflow-hidden group", className)}
    >
      {/* Image */}
      <div className="relative h-36 bg-secondary overflow-hidden">
        {image ? (
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div
            className={cn(
              "w-full h-full flex items-center justify-center text-white/50 text-3xl font-bold",
              typeColors[type],
            )}
          >
            {type.charAt(0).toUpperCase()}
          </div>
        )}

        {/* Theme Badge */}
        {theme && (
          <Badge
            variant="secondary"
            className="absolute top-2 left-2 bg-black/50 backdrop-blur-sm border-0"
          >
            {theme}
          </Badge>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-2">
        <h3 className="font-medium text-foreground line-clamp-1 group-hover:text-primary transition-colors">
          {title}
        </h3>

        {description && (
          <p className="text-sm text-foreground-muted line-clamp-2">
            {description}
          </p>
        )}

        {lastUpdated && (
          <p className="text-xs text-foreground-subtle">
            Updated {lastUpdated}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="border-t border-border p-3 flex gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          icon={<Pencil className="h-3.5 w-3.5" />}
        >
          Edit
        </Button>
        {type === "world" && (
          <Button
            size="sm"
            className="flex-1"
            icon={<Play className="h-3.5 w-3.5" />}
          >
            Play
          </Button>
        )}
      </div>
    </Card>
  );
}
