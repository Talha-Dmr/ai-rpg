"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Character } from "@/lib/api-client";
import {
  formatModifier,
  getModifier as calcModifier,
  getXpProgress,
  getXpToNextLevel,
} from "@/lib/dnd-utils";

interface CharacterQuickStatsProps {
  character: Character | null;
  loading?: boolean;
}

export function CharacterQuickStats({
  character,
  loading,
}: CharacterQuickStatsProps) {
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="h-16 rounded-lg bg-secondary" />
            <div className="h-16 rounded-lg bg-secondary" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="h-16 rounded-lg bg-secondary" />
            <div className="h-16 rounded-lg bg-secondary" />
          </div>
          <div className="h-20 rounded-lg bg-secondary" />
        </div>
      </div>
    );
  }

  if (!character) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <p className="text-sm text-foreground-muted">No character selected</p>
        <p className="text-xs text-foreground-subtle mt-1">
          Create a character to see your stats here
        </p>
      </div>
    );
  }

  const stats = character.stats;
  const xp = character.xp ?? 0;
  const xpProgress = getXpProgress(xp, character.level);
  const xpToNext = getXpToNextLevel(xp, character.level);
  const hitDiceAvailable = character.hit_dice_available ?? character.level;

  return (
    <div className="space-y-4">
      {/* Character Name & Class */}
      <div className="rounded-lg bg-secondary p-3">
        <p className="text-sm font-medium text-foreground">{character.name}</p>
        <p className="text-xs text-foreground-muted">
          {character.race} {character.class}
        </p>
      </div>

      {/* HP & AC */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-secondary p-3">
          <p className="text-xs text-foreground-muted mb-1">Hit Points</p>
          <p className="text-xl font-bold text-foreground">
            {character.hp}
            <span className="text-sm font-normal text-foreground-subtle">
              /{character.max_hp}
            </span>
          </p>
        </div>
        <div className="rounded-lg bg-secondary p-3">
          <p className="text-xs text-foreground-muted mb-1">Armor Class</p>
          <p className="text-xl font-bold text-foreground">{character.ac}</p>
        </div>
      </div>

      {/* Initiative & Speed */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-secondary p-3">
          <p className="text-xs text-foreground-muted mb-1">Initiative</p>
          <p className="text-xl font-bold text-foreground">
            {formatModifier(character.initiative)}
          </p>
        </div>
        <div className="rounded-lg bg-secondary p-3">
          <p className="text-xs text-foreground-muted mb-1">Speed</p>
          <p className="text-xl font-bold text-foreground">
            {character.speed}
            <span className="text-sm font-normal text-foreground-subtle">
              {" "}
              ft
            </span>
          </p>
        </div>
      </div>

      {/* Level & XP */}
      <div className="rounded-lg bg-secondary p-3">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs text-foreground-muted">
            Level {character.level}
          </p>
          <p className="text-xs text-foreground-muted">
            {character.level >= 20
              ? "Max Level"
              : `${xpToNext.toLocaleString()} XP to next`}
          </p>
        </div>
        <div className="h-2 rounded-full bg-surface-elevated overflow-hidden">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${xpProgress}%` }}
          />
        </div>
        <p className="text-[10px] text-foreground-subtle mt-1">
          {xp.toLocaleString()} XP
        </p>
      </div>

      {/* Hit Dice */}
      <div className="rounded-lg bg-secondary p-3">
        <div className="flex items-center justify-between">
          <p className="text-xs text-foreground-muted">Hit Dice</p>
          <p className="text-sm font-bold text-foreground">
            {hitDiceAvailable}/{character.level}
          </p>
        </div>
      </div>

      {/* Ability Scores */}
      <div>
        <p className="text-xs text-foreground-muted mb-2 uppercase tracking-wide">
          Ability Scores
        </p>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(stats).map(([key, value]) => (
            <div
              key={key}
              className="flex items-center justify-between rounded-lg bg-secondary px-3 py-2"
            >
              <span className="text-xs font-medium text-foreground-muted uppercase">
                {key}
              </span>
              <span className="text-sm font-bold text-foreground">
                {value}
                <span className="text-xs font-normal text-primary ml-1">
                  {formatModifier(calcModifier(value))}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
