"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Play, Settings, MoreVertical, Clock } from "lucide-react";

interface CampaignGridCardProps {
  id: string;
  title: string;
  worldName: string;
  worldBadge?: string;
  fantasy?: string;
  characterName?: string;
  characterPortrait?: string;
  lastPlayed?: string;
  isSetup?: boolean;
  selected?: boolean;
  onSelect?: (selected: boolean) => void;
  className?: string;
}

export function CampaignGridCard({
  id,
  title,
  worldName,
  worldBadge,
  fantasy,
  characterName,
  characterPortrait,
  lastPlayed,
  isSetup = false,
  selected = false,
  onSelect,
  className,
}: CampaignGridCardProps) {
  return (
    <Card
      variant="default"
      padding="none"
      className={cn(
        "relative overflow-hidden transition-all duration-200",
        selected && "ring-2 ring-primary",
        className,
      )}
    >
      {/* Selection Checkbox */}
      <div className="absolute top-3 left-3 z-10">
        <Checkbox
          checked={selected}
          onCheckedChange={onSelect}
          aria-label={`Select ${title}`}
        />
      </div>

      <Link href={`/campaigns/${id}/play`} className="block">
        {/* Character Portrait */}
        <div className="relative h-44 bg-secondary overflow-hidden">
          {characterPortrait ? (
            <img
              src={characterPortrait}
              alt={characterName || "Character"}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-foreground-subtle">
              {worldBadge ? (
                <span className="text-5xl font-bold opacity-30">
                  {worldBadge}
                </span>
              ) : (
                <Avatar size="xl" alt="Character" className="opacity-50" />
              )}
            </div>
          )}

          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

          {/* Character Name */}
          {characterName && (
            <div className="absolute bottom-3 left-3 right-3">
              <p className="text-base font-medium text-white truncate">
                {characterName}
              </p>
            </div>
          )}
        </div>

        {/* Campaign Info */}
        <div className="p-4 space-y-2">
          {/* Timestamp */}
          {lastPlayed && (
            <div className="flex items-center gap-1.5 text-xs text-foreground-subtle">
              <Clock className="h-3 w-3" />
              <span>{lastPlayed}</span>
            </div>
          )}

          {/* Fantasy / Theme */}
          {fantasy && (
            <Badge variant="secondary" className="text-xs">
              {fantasy}
            </Badge>
          )}

          {/* Title */}
          <h3 className="font-medium text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {title}
          </h3>

          {/* World Name */}
          <p className="text-sm text-foreground-muted line-clamp-1">
            {worldName}
          </p>
        </div>

        {/* Action Button */}
        <div className="border-t border-border p-3">
          <Button
            size="sm"
            className="w-full"
            variant={isSetup ? "outline" : "primary"}
            icon={
              isSetup ? (
                <Settings className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )
            }
          >
            {isSetup ? "Finish Setup" : "Continue"}
          </Button>
        </div>
      </Link>
    </Card>
  );
}
