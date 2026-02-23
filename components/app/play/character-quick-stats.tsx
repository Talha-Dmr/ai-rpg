"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

interface CharacterStats {
  hp: number;
  maxHp: number;
  ac: number;
  speed: number;
  proficiencyBonus: number;
  stats: {
    str: number;
    dex: number;
    con: number;
    int: number;
    wis: number;
    cha: number;
  };
  xp: number;
  level: number;
}

const mockStats: CharacterStats = {
  hp: 45,
  maxHp: 45,
  ac: 16,
  speed: 25,
  proficiencyBonus: 3,
  xp: 6500,
  level: 5,
  stats: {
    str: 18,
    dex: 12,
    con: 16,
    int: 10,
    wis: 14,
    cha: 8,
  },
};

function getModifier(score: number): string {
  const mod = Math.floor((score - 10) / 2);
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

const statLabels: Record<keyof CharacterStats["stats"], string> = {
  str: "Strength",
  dex: "Dexterity",
  con: "Constitution",
  int: "Intelligence",
  wis: "Wisdom",
  cha: "Charisma",
};

export function CharacterQuickStats() {
  const stats = mockStats;

  return (
    <div className="space-y-4">
      {/* HP & AC */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-secondary p-3">
          <p className="text-xs text-foreground-muted mb-1">Hit Points</p>
          <p className="text-xl font-bold text-foreground">
            {stats.hp}
            <span className="text-sm font-normal text-foreground-subtle">
              /{stats.maxHp}
            </span>
          </p>
        </div>
        <div className="rounded-lg bg-secondary p-3">
          <p className="text-xs text-foreground-muted mb-1">Armor Class</p>
          <p className="text-xl font-bold text-foreground">{stats.ac}</p>
        </div>
      </div>

      {/* Speed & Proficiency */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-secondary p-3">
          <p className="text-xs text-foreground-muted mb-1">Speed</p>
          <p className="text-xl font-bold text-foreground">{stats.speed} ft</p>
        </div>
        <div className="rounded-lg bg-secondary p-3">
          <p className="text-xs text-foreground-muted mb-1">Proficiency</p>
          <p className="text-xl font-bold text-foreground">
            +{stats.proficiencyBonus}
          </p>
        </div>
      </div>

      {/* Level & XP */}
      <div className="rounded-lg bg-secondary p-3">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs text-foreground-muted">Level {stats.level}</p>
          <p className="text-xs text-foreground-muted">{stats.xp} XP</p>
        </div>
        <div className="h-2 rounded-full bg-surface-elevated overflow-hidden">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${(stats.xp % 2500) / 25}%` }}
          />
        </div>
      </div>

      {/* Ability Scores */}
      <div>
        <p className="text-xs text-foreground-muted mb-2 uppercase tracking-wide">
          Ability Scores
        </p>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(stats.stats).map(([key, value]) => (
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
                  {getModifier(value)}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
