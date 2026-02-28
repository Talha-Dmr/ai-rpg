"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface DiceRollProps {
  dice: string;
  result: number;
  modifier?: number;
  total: number;
  rollType?: string;
  advantage?: boolean;
  disadvantage?: boolean;
  isCriticalHit?: boolean;
  isCriticalMiss?: boolean;
  className?: string;
}

function getDiceColor(dice: string): string {
  // Handle notations like "1d20", "2d6", etc.
  const match = dice.toLowerCase().match(/d(\d+)/);
  const diceSize = match ? `d${match[1]}` : dice.toLowerCase();

  switch (diceSize) {
    case "d4":
      return "bg-red-500";
    case "d6":
      return "bg-blue-500";
    case "d8":
      return "bg-green-500";
    case "d10":
      return "bg-purple-500";
    case "d12":
      return "bg-orange-500";
    case "d20":
      return "bg-yellow-500";
    case "d100":
      return "bg-pink-500";
    default:
      return "bg-primary";
  }
}

export function DiceRoll({
  dice,
  result,
  modifier = 0,
  total,
  rollType,
  advantage,
  disadvantage,
  isCriticalHit: propCriticalHit,
  isCriticalMiss: propCriticalMiss,
  className,
}: DiceRollProps) {
  // Use props if provided, otherwise detect from dice/result
  const criticalHit =
    propCriticalHit ?? (dice.toLowerCase().includes("d20") && result === 20);
  const criticalFail =
    propCriticalMiss ?? (dice.toLowerCase().includes("d20") && result === 1);
  const diceColor = getDiceColor(dice);

  return (
    <div className={cn("flex justify-center", className)}>
      <Card
        variant="bordered"
        padding="md"
        className={cn(
          "bg-surface-elevated text-center transition-all",
          criticalHit && "ring-2 ring-yellow-400 glow-sm",
          criticalFail && "ring-2 ring-red-400",
        )}
      >
        {/* Roll Type */}
        {rollType && (
          <Badge variant="secondary" className="mb-2">
            {rollType}
            {advantage && " (Advantage)"}
            {disadvantage && " (Disadvantage)"}
          </Badge>
        )}

        {/* Dice Visualization */}
        <div className="flex items-center justify-center gap-3">
          {/* Dice Icon */}
          <div
            className={cn(
              "flex h-12 w-12 items-center justify-center rounded-lg text-white font-bold text-lg shadow-md",
              diceColor,
            )}
          >
            {result}
          </div>

          {/* Modifier */}
          {modifier !== 0 && (
            <div className="flex items-center gap-1 text-lg font-medium text-foreground">
              <span>{modifier >= 0 ? "+" : "-"}</span>
              <span>{Math.abs(modifier)}</span>
            </div>
          )}

          {/* Equals */}
          <div className="text-foreground-subtle text-lg">=</div>

          {/* Total */}
          <div
            className={cn(
              "text-2xl font-bold",
              criticalHit && "text-yellow-400",
              criticalFail && "text-red-400",
              !criticalHit && !criticalFail && "text-foreground",
            )}
          >
            {total}
          </div>
        </div>

        {/* Critical Labels */}
        {criticalHit && (
          <p className="mt-2 text-sm font-bold text-yellow-400 animate-pulse">
            CRITICAL HIT!
          </p>
        )}
        {criticalFail && (
          <p className="mt-2 text-sm font-bold text-red-400">Critical Fail</p>
        )}

        {/* Dice Type */}
        <p className="mt-2 text-xs text-foreground-subtle uppercase tracking-wide">
          {dice} Roll
        </p>
      </Card>
    </div>
  );
}
