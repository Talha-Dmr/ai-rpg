"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Clock, Play, Settings } from "lucide-react";

interface CampaignCardProps {
  id: string;
  title: string;
  worldName: string;
  worldBadge?: string;
  characterName?: string;
  characterPortrait?: string;
  lastPlayed?: string;
  isSetup?: boolean;
  className?: string;
}

export function CampaignCard({
  id,
  title,
  worldName,
  worldBadge,
  characterName,
  characterPortrait,
  lastPlayed,
  isSetup = false,
  className,
}: CampaignCardProps) {
  return (
    <Card
      variant="default"
      padding="none"
      hover
      className={cn("overflow-hidden group", className)}
    >
      <Link href={`/campaigns/${id}/play`} className="block">
        <div className="p-4">
          {/* Character Portrait / World Badge */}
          <div className="relative h-32 rounded-lg bg-secondary mb-3 overflow-hidden">
            {characterPortrait ? (
              <img
                src={characterPortrait}
                alt={characterName || "Character"}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-foreground-subtle">
                {worldBadge ? (
                  <span className="text-4xl font-bold opacity-30">
                    {worldBadge}
                  </span>
                ) : (
                  <span className="text-3xl opacity-30">RPG</span>
                )}
              </div>
            )}

            {/* Overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

            {/* Character name overlay */}
            {characterName && (
              <div className="absolute bottom-2 left-2 right-2">
                <p className="text-sm font-medium text-white truncate">
                  {characterName}
                </p>
              </div>
            )}
          </div>

          {/* Campaign Info */}
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-medium text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                {title}
              </h3>
            </div>

            <p className="text-sm text-foreground-muted line-clamp-1">
              {worldName}
            </p>

            {lastPlayed && (
              <div className="flex items-center gap-1.5 text-xs text-foreground-subtle">
                <Clock className="h-3 w-3" />
                <span>{lastPlayed}</span>
              </div>
            )}
          </div>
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
