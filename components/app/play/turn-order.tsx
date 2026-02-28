"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useActiveEncounter, useEncounterActions } from "@/hooks/use-api";
import type { Combatant, CombatantStatus } from "@/lib/api-client";

function getStatusColor(status: CombatantStatus): string {
  switch (status) {
    case "unscathed":
      return "bg-green-500";
    case "minor_injuries":
      return "bg-yellow-500";
    case "bloodied":
      return "bg-orange-500";
    case "critical":
      return "bg-red-500";
    case "dead":
      return "bg-gray-500";
    default:
      return "bg-gray-500";
  }
}

function getHpPercentage(combatant: Combatant): number {
  return Math.max(0, Math.min(100, (combatant.hp / combatant.max_hp) * 100));
}

interface TurnOrderProps {
  campaignId: string;
  currentCharacterId?: string;
}

export function TurnOrder({ campaignId, currentCharacterId }: TurnOrderProps) {
  const { encounter, loading, error, refetch } = useActiveEncounter(campaignId);
  const actions = useEncounterActions(campaignId);

  // Sort combatants by turn order
  const sortedCombatants = React.useMemo(() => {
    if (!encounter) return [];
    return encounter.turn_order
      .map((id) => encounter.combatants.find((c) => c.id === id))
      .filter(Boolean) as Combatant[];
  }, [encounter]);

  // Get current combatant
  const currentCombatantId =
    encounter?.turn_order[encounter.current_turn_index];
  const currentCombatant = encounter?.combatants.find(
    (c) => c.id === currentCombatantId,
  );

  // Check if it's the current player's turn
  const isPlayerTurn =
    currentCombatant?.is_player && currentCombatant?.id === currentCharacterId;

  // Check if it's an NPC turn
  const isNPCTurn = currentCombatant && !currentCombatant.is_player;

  // Handle end turn
  const handleEndTurn = async () => {
    if (!currentCombatantId || !currentCharacterId) return;
    const result = await actions.endPlayerTurn(
      currentCharacterId,
      currentCombatantId,
    );
    if (result) {
      refetch();
    }
  };

  // Handle NPC turn
  const handleRunNPCTurn = async () => {
    if (!currentCombatantId) return;
    const result = await actions.runNPCTurn(currentCombatantId);
    if (result) {
      refetch();
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="text-sm text-foreground-muted">
          Loading encounter...
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-4">
        <div className="text-sm text-red-500">{error}</div>
        <Button size="sm" variant="outline" onClick={refetch}>
          Retry
        </Button>
      </div>
    );
  }

  // No active encounter
  if (!encounter) {
    return (
      <div className="space-y-4">
        <div className="text-sm text-foreground-muted">No active encounter</div>
        <Button
          size="sm"
          onClick={() => actions.startEncounter({}).then(refetch)}
          disabled={actions.isStarting}
        >
          {actions.isStarting ? "Starting..." : "Start Encounter"}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Round Info */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-foreground-muted">Round</span>
        <span className="font-medium text-foreground">{encounter.round}</span>
      </div>

      {/* Current Turn Actions */}
      {currentCombatant && (
        <div className="space-y-2">
          <div className="text-xs text-foreground-muted">
            Current:{" "}
            <span className="font-medium text-foreground">
              {currentCombatant.name}
            </span>
          </div>
          {isPlayerTurn && (
            <Button
              size="sm"
              className="w-full"
              onClick={handleEndTurn}
              disabled={actions.isEndingTurn}
            >
              {actions.isEndingTurn ? "Ending..." : "End Turn"}
            </Button>
          )}
          {isNPCTurn && (
            <Button
              size="sm"
              className="w-full"
              variant="secondary"
              onClick={handleRunNPCTurn}
              disabled={actions.isRunningNPC}
            >
              {actions.isRunningNPC ? "Running..." : "Run NPC Turn"}
            </Button>
          )}
        </div>
      )}

      {/* Combatant List */}
      <div className="space-y-2">
        {sortedCombatants.map((combatant, index) => {
          const isCurrentTurn = combatant.id === currentCombatantId;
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
                src={combatant.avatar_url || null}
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
                  {!combatant.is_player && (
                    <span className="ml-1 text-xs text-foreground-muted">
                      (NPC)
                    </span>
                  )}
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
                {combatant.hp}/{combatant.max_hp}
              </span>
            </div>
          );
        })}
      </div>

      {/* Error display */}
      {actions.error && (
        <div className="text-xs text-red-500">{actions.error}</div>
      )}

      {/* End Encounter Button */}
      <Button
        size="sm"
        variant="destructive"
        className="w-full"
        onClick={() => actions.endEncounter().then(refetch)}
      >
        End Encounter
      </Button>
    </div>
  );
}
