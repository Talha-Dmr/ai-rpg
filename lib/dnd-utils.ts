export interface Skill {
  name: string;
  key: string;
  ability: "str" | "dex" | "con" | "int" | "wis" | "cha";
}

export const SKILLS: Skill[] = [
  { name: "Acrobatics", key: "acrobatics", ability: "dex" },
  { name: "Animal Handling", key: "animal_handling", ability: "wis" },
  { name: "Arcana", key: "arcana", ability: "int" },
  { name: "Athletics", key: "athletics", ability: "str" },
  { name: "Deception", key: "deception", ability: "cha" },
  { name: "History", key: "history", ability: "int" },
  { name: "Insight", key: "insight", ability: "wis" },
  { name: "Intimidation", key: "intimidation", ability: "cha" },
  { name: "Investigation", key: "investigation", ability: "int" },
  { name: "Medicine", key: "medicine", ability: "wis" },
  { name: "Nature", key: "nature", ability: "int" },
  { name: "Perception", key: "perception", ability: "wis" },
  { name: "Performance", key: "performance", ability: "cha" },
  { name: "Persuasion", key: "persuasion", ability: "cha" },
  { name: "Religion", key: "religion", ability: "int" },
  { name: "Sleight of Hand", key: "sleight_of_hand", ability: "dex" },
  { name: "Stealth", key: "stealth", ability: "dex" },
  { name: "Survival", key: "survival", ability: "wis" },
];

export const SAVING_THROWS: Skill[] = [
  { name: "Strength", key: "save_str", ability: "str" },
  { name: "Dexterity", key: "save_dex", ability: "dex" },
  { name: "Constitution", key: "save_con", ability: "con" },
  { name: "Intelligence", key: "save_int", ability: "int" },
  { name: "Wisdom", key: "save_wis", ability: "wis" },
  { name: "Charisma", key: "save_cha", ability: "cha" },
];

export const ABILITY_SHORT_NAMES: Record<string, string> = {
  str: "STR",
  dex: "DEX",
  con: "CON",
  int: "INT",
  wis: "WIS",
  cha: "CHA",
};

export const ABILITY_FULL_NAMES: Record<string, string> = {
  str: "Strength",
  dex: "Dexterity",
  con: "Constitution",
  int: "Intelligence",
  wis: "Wisdom",
  cha: "Charisma",
};

/**
 * Format a modifier value with +/- sign
 */
export function formatModifier(value: number): string {
  return value >= 0 ? `+${value}` : `${value}`;
}

/**
 * Calculate ability modifier from score
 */
export function getModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

/**
 * Calculate proficiency bonus from level
 */
export function getProficiencyBonus(level: number): number {
  return Math.ceil(level / 4) + 1;
}

/**
 * Group skills by ability score
 */
export function getSkillsByAbility(): Record<string, Skill[]> {
  return SKILLS.reduce(
    (acc, skill) => {
      if (!acc[skill.ability]) {
        acc[skill.ability] = [];
      }
      acc[skill.ability].push(skill);
      return acc;
    },
    {} as Record<string, Skill[]>,
  );
}

/**
 * D&D 5e XP thresholds by level
 * Index 0 = level 1, index 19 = level 20
 */
export const XP_THRESHOLDS: number[] = [
  0, // Level 1
  300, // Level 2
  900, // Level 3
  2700, // Level 4
  6500, // Level 5
  14000, // Level 6
  23000, // Level 7
  34000, // Level 8
  48000, // Level 9
  64000, // Level 10
  85000, // Level 11
  100000, // Level 12
  120000, // Level 13
  140000, // Level 14
  165000, // Level 15
  195000, // Level 16
  225000, // Level 17
  265000, // Level 18
  305000, // Level 19
  355000, // Level 20
];

/**
 * Calculate XP progress percentage to next level
 * Returns 100 if at max level (20)
 */
export function getXpProgress(xp: number, level: number): number {
  if (level >= 20) return 100;

  const currentThreshold = XP_THRESHOLDS[level - 1] || 0;
  const nextThreshold = XP_THRESHOLDS[level] || XP_THRESHOLDS[19];

  if (nextThreshold === currentThreshold) return 100;

  const progress =
    ((xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100;
  return Math.min(100, Math.max(0, progress));
}

/**
 * Get XP needed for next level
 */
export function getXpToNextLevel(xp: number, level: number): number {
  if (level >= 20) return 0;

  const nextThreshold = XP_THRESHOLDS[level] || XP_THRESHOLDS[19];
  return Math.max(0, nextThreshold - xp);
}
