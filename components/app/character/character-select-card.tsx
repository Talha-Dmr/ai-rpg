"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Star } from "lucide-react";

interface CharacterStats {
  str: number;
  dex: number;
  con: number;
  int: number;
  wis: number;
  cha: number;
}

interface CharacterSelectCardProps {
  id: string;
  name: string;
  race: string;
  class: string;
  alignment?: string;
  level: number;
  hp: number;
  ac: number;
  stats: CharacterStats;
  portrait?: string;
  creator?: string;
  isFeatured?: boolean;
  isOwned?: boolean;
  selected?: boolean;
  onSelect?: () => void;
  className?: string;
}

function getStatColor(value: number): string {
  if (value >= 16) return "text-green-400";
  if (value >= 14) return "text-blue-400";
  if (value >= 12) return "text-yellow-400";
  if (value >= 10) return "text-foreground-muted";
  return "text-red-400";
}

function getModifier(score: number): string {
  const mod = Math.floor((score - 10) / 2);
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

export function CharacterSelectCard({
  id,
  name,
  race,
  class: className,
  alignment,
  level,
  hp,
  ac,
  stats,
  portrait,
  creator,
  isFeatured = false,
  isOwned = false,
  selected = false,
  onSelect,
  className: cnClassName,
}: CharacterSelectCardProps) {
  return (
    <Card
      variant="default"
      padding="none"
      hover
      className={cn(
        "cursor-pointer overflow-hidden transition-all",
        selected && "ring-2 ring-primary",
        cnClassName,
      )}
      onClick={onSelect}
    >
      {/* Portrait */}
      <div className="relative h-32 bg-secondary overflow-hidden">
        {portrait ? (
          <img
            src={portrait}
            alt={name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Avatar size="xl" alt={name} className="opacity-50" />
          </div>
        )}

        {/* Featured Badge */}
        {isFeatured && (
          <Badge className="absolute top-2 right-2 gap-1">
            <Star className="h-3 w-3 fill-current" />
            Featured
          </Badge>
        )}

        {/* Creator Badge */}
        {creator && !isOwned && (
          <Badge
            variant="secondary"
            className="absolute bottom-2 right-2 text-xs"
          >
            {creator}
          </Badge>
        )}

        {/* Owned Badge */}
        {isOwned && (
          <Badge
            variant="secondary"
            className="absolute bottom-2 right-2 text-xs bg-primary-muted text-primary"
          >
            Yours
          </Badge>
        )}
      </div>

      {/* Stats Grid */}
      <div className="p-3">
        <div className="grid grid-cols-6 gap-1 mb-3">
          {Object.entries(stats).map(([stat, value]) => (
            <div key={stat} className="text-center">
              <p className="text-[10px] uppercase text-foreground-subtle mb-0.5">
                {stat}
              </p>
              <p className={cn("text-xs font-bold", getStatColor(value))}>
                {value}
              </p>
            </div>
          ))}
        </div>

        {/* Character Info */}
        <div className="space-y-1">
          <h3 className="font-medium text-foreground line-clamp-1">{name}</h3>
          <p className="text-sm text-foreground-muted line-clamp-1">
            {race} {className}
          </p>
        </div>

        {/* Level, HP, AC */}
        <div className="flex items-center gap-3 mt-2 text-xs text-foreground-subtle">
          <span>LVL {level}</span>
          <span>HP {hp}</span>
          <span>AC {ac}</span>
        </div>
      </div>
    </Card>
  );
}
