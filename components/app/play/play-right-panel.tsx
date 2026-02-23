"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { TurnOrder } from "./turn-order";
import { CharacterQuickStats } from "./character-quick-stats";

interface PlayRightPanelProps {
  collapsed?: boolean;
}

export function PlayRightPanel({ collapsed = false }: PlayRightPanelProps) {
  const [activeSection, setActiveSection] = React.useState<"combat" | "stats">(
    "combat",
  );

  return (
    <aside className="flex w-72 flex-col border-l border-border bg-surface overflow-hidden">
      {/* Section Tabs */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveSection("combat")}
          className={cn(
            "flex-1 px-4 py-2.5 text-sm font-medium transition-colors",
            activeSection === "combat"
              ? "text-primary border-b-2 border-primary"
              : "text-foreground-muted hover:text-foreground",
          )}
        >
          Combat
        </button>
        <button
          onClick={() => setActiveSection("stats")}
          className={cn(
            "flex-1 px-4 py-2.5 text-sm font-medium transition-colors",
            activeSection === "stats"
              ? "text-primary border-b-2 border-primary"
              : "text-foreground-muted hover:text-foreground",
          )}
        >
          Stats
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeSection === "combat" ? <TurnOrder /> : <CharacterQuickStats />}
      </div>
    </aside>
  );
}
