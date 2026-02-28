"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Character } from "@/lib/api-client";
import {
  SKILLS,
  SAVING_THROWS,
  ABILITY_SHORT_NAMES,
  formatModifier,
  getModifier,
} from "@/lib/dnd-utils";

interface CharacterSheetProps {
  character: Character | null;
  loading?: boolean;
}

export function CharacterSheet({ character, loading }: CharacterSheetProps) {
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse space-y-3">
          <div className="h-12 rounded-lg bg-secondary" />
          <div className="h-8 rounded-lg bg-secondary" />
          <div className="grid grid-cols-3 gap-2">
            <div className="h-16 rounded-lg bg-secondary" />
            <div className="h-16 rounded-lg bg-secondary" />
            <div className="h-16 rounded-lg bg-secondary" />
          </div>
          <div className="h-40 rounded-lg bg-secondary" />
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
  const skills = character.skills;
  const saves = character.saves;

  return (
    <div className="space-y-4">
      {/* Header - Name, Race, Class, Level, Alignment */}
      <div className="rounded-lg bg-secondary p-3">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-base font-semibold text-foreground">
              {character.name}
              {character.pronouns && (
                <span className="text-xs font-normal text-foreground-muted ml-2">
                  ({character.pronouns})
                </span>
              )}
            </p>
            <p className="text-xs text-foreground-muted">
              {character.race} {character.class} {character.level}
            </p>
          </div>
          {character.alignment && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/20 text-primary font-medium">
              {character.alignment}
            </span>
          )}
        </div>
      </div>

      {/* Combat Stats Row */}
      <div className="grid grid-cols-4 gap-2">
        <CombatStat label="HP" value={`${character.hp}/${character.max_hp}`} />
        <CombatStat label="AC" value={character.ac} />
        <CombatStat label="Init" value={formatModifier(character.initiative)} />
        <CombatStat label="Speed" value={`${character.speed}ft`} />
      </div>

      {/* Proficiency Bonus */}
      <div className="flex items-center justify-center rounded-lg bg-secondary px-3 py-2">
        <span className="text-xs text-foreground-muted">Proficiency Bonus</span>
        <span className="ml-2 text-sm font-bold text-primary">
          +{character.proficiency_bonus}
        </span>
      </div>

      {/* Ability Scores */}
      <div>
        <p className="text-xs text-foreground-muted mb-2 uppercase tracking-wide">
          Ability Scores
        </p>
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(stats).map(([key, value]) => (
            <AbilityScore
              key={key}
              name={ABILITY_SHORT_NAMES[key] || key.toUpperCase()}
              value={value}
              modifier={getModifier(value)}
            />
          ))}
        </div>
      </div>

      {/* Saving Throws & Skills Side by Side */}
      <div className="grid grid-cols-2 gap-3">
        {/* Saving Throws */}
        <div>
          <p className="text-xs text-foreground-muted mb-2 uppercase tracking-wide">
            Saving Throws
          </p>
          <div className="space-y-1">
            {SAVING_THROWS.map((save) => (
              <SkillRow
                key={save.key}
                name={save.name}
                modifier={saves?.[save.key as keyof typeof saves] ?? 0}
                compact
              />
            ))}
          </div>
        </div>

        {/* Skills */}
        <div>
          <p className="text-xs text-foreground-muted mb-2 uppercase tracking-wide">
            Skills
          </p>
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {SKILLS.map((skill) => (
              <SkillRow
                key={skill.key}
                name={skill.name}
                modifier={skills?.[skill.key as keyof typeof skills] ?? 0}
                ability={ABILITY_SHORT_NAMES[skill.ability]}
                compact
              />
            ))}
          </div>
        </div>
      </div>

      {/* Roleplay Section */}
      {(character.brief_description ||
        character.appearance ||
        character.personality ||
        character.mannerisms ||
        character.backstory) && (
        <div>
          <p className="text-xs text-foreground-muted mb-2 uppercase tracking-wide">
            Roleplay
          </p>
          <div className="space-y-2">
            {character.brief_description && (
              <RoleplayField
                label="Description"
                value={character.brief_description}
              />
            )}
            {character.appearance && (
              <RoleplayField label="Appearance" value={character.appearance} />
            )}
            {character.personality && (
              <RoleplayField
                label="Personality"
                value={character.personality}
              />
            )}
            {character.mannerisms && (
              <RoleplayField label="Mannerisms" value={character.mannerisms} />
            )}
            {character.backstory && (
              <RoleplayField label="Backstory" value={character.backstory} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CombatStat({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-lg bg-secondary p-2 text-center">
      <p className="text-[10px] text-foreground-muted uppercase">{label}</p>
      <p className="text-sm font-bold text-foreground">{value}</p>
    </div>
  );
}

function AbilityScore({
  name,
  value,
  modifier,
}: {
  name: string;
  value: number;
  modifier: number;
}) {
  return (
    <div className="rounded-lg bg-secondary p-2 text-center">
      <p className="text-[10px] text-foreground-muted uppercase">{name}</p>
      <p className="text-lg font-bold text-foreground">{value}</p>
      <p className="text-xs text-primary font-medium">
        {formatModifier(modifier)}
      </p>
    </div>
  );
}

function SkillRow({
  name,
  modifier,
  ability,
  compact = false,
}: {
  name: string;
  modifier: number;
  ability?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between rounded bg-secondary/50 px-2",
        compact ? "py-1" : "py-2",
      )}
    >
      <div className="flex items-center gap-1 min-w-0">
        <span
          className={cn(
            "text-foreground-muted truncate",
            compact ? "text-[10px]" : "text-xs",
          )}
        >
          {name}
        </span>
        {ability && (
          <span className="text-[9px] text-foreground-subtle">({ability})</span>
        )}
      </div>
      <span
        className={cn(
          "font-bold",
          compact ? "text-xs" : "text-sm",
          modifier >= 0 ? "text-primary" : "text-foreground",
        )}
      >
        {formatModifier(modifier)}
      </span>
    </div>
  );
}

function RoleplayField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-secondary/50 p-2">
      <p className="text-[10px] text-foreground-muted uppercase tracking-wide mb-1">
        {label}
      </p>
      <p className="text-xs text-foreground leading-relaxed">{value}</p>
    </div>
  );
}
