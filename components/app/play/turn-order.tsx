"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Avatar } from "@/components/ui/avatar";

interface Combatant {
  id: string;
  name: string;
  initiative: number;
  hp: number;
  maxHp: number;
  status: "unscathed" | "minor_injuries" | "bloodied" | "critical";
  isPlayer: boolean;
}

const mockCombatants: Combatant[] = [
  {
    id: "1",
    name: "Thorin",
    initiative: 18,
    hp: 45,
    maxHp: 45,
    status: "unscathed",
    isPlayer: true,
  },
  {
    id: "2",
    name: "Goblin 1",
    initiative: 14,
    hp: 7,
    maxHp: 7,
    status: "unscathed",
    isPlayer: false,
  },
  {
    id: "3",
    name: "Elara",
    initiative: 12,
    hp: 28,
    maxHp: 32,
    status: "minor_injuries",
    isPlayer: true,
  },
  {
    id: "4",
    name: "Goblin 2",
    initiative: 8,
    hp: 0,
    maxHp: 7,
    status: "critical",
    isPlayer: false,
  },
  {
    id: "5",
    name: "Grimjaw",
    initiative: 6,
    hp: 38,
    maxHp: 52,
    status: "bloodied",
    isPlayer: true,
  },
];

function getStatusColor(status: Combatant["status"]): string {
  switch (status) {
    case "unscathed":
      return "bg-green-500";
    case "minor_injuries":
      return "bg-yellow-500";
    case "bloodied":
      return "bg-orange-500";
    case "critical":
      return "bg-red-500";
    default:
      return "bg-gray-500";
  }
}

function getHpPercentage(combatant: Combatant): number {
  return Math.max(0, Math.min(100, (combatant.hp / combatant.maxHp) * 100));
}

export function TurnOrder() {
  const [currentTurn, setCurrentTurn] = React.useState(0);
  const [round, setRound] = React.useState(1);

  const sortedCombatants = React.useMemo(
    () => [...mockCombatants].sort((a, b) => b.initiative - a.initiative),
    [],
  );

  return (
    <div className="space-y-4">
      {/* Round Info */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-foreground-muted">Round</span>
        <span className="font-medium text-foreground">{round}</span>
      </div>

      {/* Combatant List */}
      <div className="space-y-2">
        {sortedCombatants.map((combatant, index) => {
          const isCurrentTurn = index === currentTurn;
          const isDead = combatant.hp <= 0;

          return (
            <div
              key={combatant.id}
              className={cn(
                "flex items-center gap-3 rounded-lg p-2 transition-colors",
                isCurrentTurn && "bg-primary-muted ring-1 ring-primary",
                isDead && "opacity-50",
              )}
            >
              {/* Initiative */}
              <div
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded text-xs font-bold",
                  isCurrentTurn
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-foreground-muted",
                )}
              >
                {combatant.initiative}
              </div>

              {/* Avatar */}
              <Avatar
                size="sm"
                src={null}
                alt={combatant.name}
                className={cn(isDead && "grayscale")}
              />

              {/* Name & HP */}
              <div className="flex-1 min-w-0">
                <p
                  className={cn(
                    "text-sm font-medium truncate",
                    isCurrentTurn ? "text-primary" : "text-foreground",
                  )}
                >
                  {combatant.name}
                </p>

                {/* HP Bar */}
                <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden mt-1">
                  <div
                    className={cn(
                      "h-full transition-all",
                      getStatusColor(combatant.status),
                    )}
                    style={{ width: `${getHpPercentage(combatant)}%` }}
                  />
                </div>
              </div>

              {/* HP Text */}
              <span className="text-xs text-foreground-muted">
                {combatant.hp}/{combatant.maxHp}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
