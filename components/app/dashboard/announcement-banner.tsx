"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { ArrowRight, Sparkles, Trophy, Gift, Megaphone } from "lucide-react";

interface AnnouncementBannerProps {
  type: "contest" | "update" | "feature" | "promo";
  title: string;
  description?: string;
  href: string;
  image?: string;
  className?: string;
}

const typeConfig = {
  contest: {
    icon: Trophy,
    color: "text-yellow-400",
    bg: "bg-yellow-400/10",
    border: "border-yellow-400/20",
  },
  update: {
    icon: Megaphone,
    color: "text-blue-400",
    bg: "bg-blue-400/10",
    border: "border-blue-400/20",
  },
  feature: {
    icon: Sparkles,
    color: "text-purple-400",
    bg: "bg-purple-400/10",
    border: "border-purple-400/20",
  },
  promo: {
    icon: Gift,
    color: "text-green-400",
    bg: "bg-green-400/10",
    border: "border-green-400/20",
  },
};

export function AnnouncementBanner({
  type,
  title,
  description,
  href,
  image,
  className,
}: AnnouncementBannerProps) {
  const config = typeConfig[type];
  const Icon = config.icon;

  return (
    <Link
      href={href}
      className={cn(
        "group relative flex overflow-hidden rounded-xl border transition-all duration-300",
        "bg-surface hover:border-primary/50 hover:shadow-lg",
        config.border,
        className,
      )}
    >
      {/* Background Image (optional) */}
      {image && (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20 group-hover:opacity-30 transition-opacity"
          style={{ backgroundImage: `url(${image})` }}
        />
      )}

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/80 to-transparent" />

      {/* Content */}
      <div className="relative flex items-center gap-4 p-6 w-full">
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg",
            config.bg,
          )}
        >
          <Icon className={cn("h-6 w-6", config.color)} />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
            {title}
          </h3>
          {description && (
            <p className="text-sm text-foreground-muted mt-1 line-clamp-2">
              {description}
            </p>
          )}
        </div>

        <ArrowRight className="h-5 w-5 text-foreground-muted group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
      </div>
    </Link>
  );
}
