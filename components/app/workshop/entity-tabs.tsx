"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export type EntityTab =
  | "worlds"
  | "characters"
  | "races"
  | "classes"
  | "factions"
  | "monsters"
  | "items"
  | "spells"
  | "feats";

interface EntityTabsProps {
  activeTab: EntityTab;
  onTabChange: (tab: EntityTab) => void;
  className?: string;
}

const tabs: { id: EntityTab; label: string; count?: number }[] = [
  { id: "worlds", label: "Worlds" },
  { id: "characters", label: "Characters" },
  { id: "races", label: "Races" },
  { id: "classes", label: "Classes" },
  { id: "factions", label: "Factions" },
  { id: "monsters", label: "Monsters" },
  { id: "items", label: "Items" },
  { id: "spells", label: "Spells" },
  { id: "feats", label: "Feats" },
];

export function EntityTabs({
  activeTab,
  onTabChange,
  className,
}: EntityTabsProps) {
  return (
    <div className={cn("border-b border-border", className)}>
      <div
        className="flex overflow-x-auto scrollbar-hide"
        style={{ scrollbarWidth: "none" }}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors relative",
                isActive
                  ? "text-primary"
                  : "text-foreground-muted hover:text-foreground",
              )}
            >
              {tab.label}
              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
