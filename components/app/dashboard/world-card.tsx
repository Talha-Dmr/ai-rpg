"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Heart, Play, Copy, Users } from "lucide-react";

interface SocialMetrics {
  plays: number;
  likes: number;
  clones: number;
}

interface WorldCardProps {
  id: string;
  title: string;
  description?: string;
  image?: string | null;
  theme?: string;
  creator?: {
    name: string;
    avatar?: string | null;
  };
  metrics?: SocialMetrics;
  isFeatured?: boolean;
  className?: string;
}

function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
}

export function WorldCard({
  id,
  title,
  description,
  image,
  theme,
  creator,
  metrics,
  isFeatured = false,
  className,
}: WorldCardProps) {
  return (
    <Card
      variant="default"
      padding="none"
      hover
      className={cn("overflow-hidden group", className)}
    >
      <Link href={`/worlds/${id}`} className="block">
        {/* Image */}
        <div className="relative h-40 bg-secondary overflow-hidden">
          {image ? (
            <img
              src={image}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-4xl opacity-30">World</span>
            </div>
          )}

          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Theme Badge */}
          {theme && (
            <Badge
              variant="secondary"
              className="absolute top-2 left-2 bg-black/50 backdrop-blur-sm border-0"
            >
              {theme}
            </Badge>
          )}

          {/* Featured Badge */}
          {isFeatured && (
            <Badge className="absolute top-2 right-2">Featured</Badge>
          )}

          {/* Title overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-3">
            <h3 className="font-semibold text-white line-clamp-1">{title}</h3>
          </div>
        </div>

        {/* Content */}
        <div className="p-3 space-y-3">
          {/* Description */}
          {description && (
            <p className="text-sm text-foreground-muted line-clamp-2">
              {description}
            </p>
          )}

          {/* Creator */}
          {creator && (
            <div className="flex items-center gap-2">
              <Avatar size="xs" src={creator.avatar} alt={creator.name} />
              <span className="text-xs text-foreground-muted truncate">
                by {creator.name}
              </span>
            </div>
          )}

          {/* Metrics */}
          {metrics && (
            <div className="flex items-center gap-3 text-xs text-foreground-subtle">
              {metrics.plays > 0 && (
                <div className="flex items-center gap-1">
                  <Play className="h-3 w-3" />
                  <span>{formatNumber(metrics.plays)}</span>
                </div>
              )}
              {metrics.likes > 0 && (
                <div className="flex items-center gap-1">
                  <Heart className="h-3 w-3" />
                  <span>{formatNumber(metrics.likes)}</span>
                </div>
              )}
              {metrics.clones > 0 && (
                <div className="flex items-center gap-1">
                  <Copy className="h-3 w-3" />
                  <span>{formatNumber(metrics.clones)}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </Link>
    </Card>
  );
}
