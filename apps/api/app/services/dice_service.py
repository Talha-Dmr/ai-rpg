"""Dice rolling service for RPG mechanics."""

import random
import re
from dataclasses import dataclass
from enum import Enum
from typing import Literal


class RollType(str, Enum):
    """Types of dice rolls."""

    ATTACK = "attack"
    SKILL_CHECK = "skill_check"
    SAVING_THROW = "saving_throw"
    DAMAGE = "damage"
    CUSTOM = "custom"


class RollMode(str, Enum):
    """Roll modes for d20 rolls."""

    NORMAL = "normal"
    ADVANTAGE = "advantage"
    DISADVANTAGE = "disadvantage"


@dataclass
class DiceRollResult:
    """Result of a dice roll."""

    dice_notation: str
    rolls: list[int]
    modifier: int
    total: int
    roll_type: RollType
    mode: RollMode
    is_critical_hit: bool = False
    is_critical_miss: bool = False
    description: str = ""


class DiceService:
    """Service for rolling dice and calculating results."""

    # Standard D&D dice
    DICE_PATTERN = re.compile(r"(\d+)?d(\d+)([+-]\d+)?", re.IGNORECASE)

    def roll_d20(
        self,
        modifier: int = 0,
        mode: RollMode = RollMode.NORMAL,
        roll_type: RollType = RollType.SKILL_CHECK,
        description: str = "",
    ) -> DiceRollResult:
        """
        Roll a d20 with optional modifier and advantage/disadvantage.

        Args:
            modifier: The modifier to add to the roll
            mode: NORMAL, ADVANTAGE, or DISADVANTAGE
            roll_type: Type of roll (attack, skill check, etc.)
            description: What the roll is for

        Returns:
            DiceRollResult with roll details
        """
        if mode == RollMode.ADVANTAGE:
            roll1 = random.randint(1, 20)
            roll2 = random.randint(1, 20)
            natural_roll = max(roll1, roll2)
            rolls = [roll1, roll2]
            notation = "2d20kh1"
        elif mode == RollMode.DISADVANTAGE:
            roll1 = random.randint(1, 20)
            roll2 = random.randint(1, 20)
            natural_roll = min(roll1, roll2)
            rolls = [roll1, roll2]
            notation = "2d20kl1"
        else:
            natural_roll = random.randint(1, 20)
            rolls = [natural_roll]
            notation = "1d20"

        total = natural_roll + modifier

        # Check for critical hit/miss (only for d20 attacks)
        is_critical_hit = natural_roll == 20 and roll_type == RollType.ATTACK
        is_critical_miss = natural_roll == 1 and roll_type == RollType.ATTACK

        return DiceRollResult(
            dice_notation=notation,
            rolls=rolls,
            modifier=modifier,
            total=total,
            roll_type=roll_type,
            mode=mode,
            is_critical_hit=is_critical_hit,
            is_critical_miss=is_critical_miss,
            description=description,
        )

    def roll_dice(
        self,
        notation: str,
        roll_type: RollType = RollType.CUSTOM,
        description: str = "",
    ) -> DiceRollResult:
        """
        Roll dice based on notation (e.g., "2d6+3", "1d8", "4d6kh3").

        Args:
            notation: Dice notation string
            roll_type: Type of roll
            description: What the roll is for

        Returns:
            DiceRollResult with roll details
        """
        notation = notation.lower().replace(" ", "")

        # Handle keep highest/lowest
        keep_highest = 0
        keep_lowest = 0
        if "kh" in notation:
            match = re.search(r"kh(\d+)", notation)
            if match:
                keep_highest = int(match.group(1))
                notation = re.sub(r"kh\d+", "", notation)
        elif "kl" in notation:
            match = re.search(r"kl(\d+)", notation)
            if match:
                keep_lowest = int(match.group(1))
                notation = re.sub(r"kl\d+", "", notation)

        # Parse basic notation
        match = self.DICE_PATTERN.match(notation)
        if not match:
            raise ValueError(f"Invalid dice notation: {notation}")

        num_dice = int(match.group(1)) if match.group(1) else 1
        dice_size = int(match.group(2))
        modifier = int(match.group(3)) if match.group(3) else 0

        # Roll the dice
        rolls = [random.randint(1, dice_size) for _ in range(num_dice)]

        # Apply keep highest/lowest
        if keep_highest and keep_highest < len(rolls):
            sorted_rolls = sorted(rolls, reverse=True)
            kept_rolls = sorted_rolls[:keep_highest]
            total = sum(kept_rolls) + modifier
        elif keep_lowest and keep_lowest < len(rolls):
            sorted_rolls = sorted(rolls)
            kept_rolls = sorted_rolls[:keep_lowest]
            total = sum(kept_rolls) + modifier
        else:
            total = sum(rolls) + modifier

        return DiceRollResult(
            dice_notation=f"{num_dice}d{dice_size}",
            rolls=rolls,
            modifier=modifier,
            total=total,
            roll_type=roll_type,
            mode=RollMode.NORMAL,
            description=description,
        )

    def roll_damage(
        self,
        dice_notation: str,
        modifier: int = 0,
        is_critical: bool = False,
    ) -> DiceRollResult:
        """
        Roll damage dice, doubling dice on critical hit.

        Args:
            dice_notation: Dice notation (e.g., "2d6")
            modifier: Damage modifier
            is_critical: Whether this is a critical hit

        Returns:
            DiceRollResult with damage details
        """
        if is_critical:
            # Double the dice for critical hits
            match = self.DICE_PATTERN.match(dice_notation.lower())
            if match:
                num_dice = int(match.group(1)) if match.group(1) else 1
                dice_size = int(match.group(2))
                dice_notation = f"{num_dice * 2}d{dice_size}"

        return self.roll_dice(
            notation=dice_notation,
            roll_type=RollType.DAMAGE,
            description="Damage roll" + (" (CRITICAL!)" if is_critical else ""),
        )

    def format_roll_message(self, result: DiceRollResult) -> str:
        """
        Format a roll result as a human-readable message.

        Args:
            result: The roll result

        Returns:
            Formatted message string
        """
        mode_str = ""
        if result.mode == RollMode.ADVANTAGE:
            mode_str = " with Advantage"
        elif result.mode == RollMode.DISADVANTAGE:
            mode_str = " with Disadvantage"

        roll_str = " + ".join(str(r) for r in result.rolls)
        if len(result.rolls) > 1:
            roll_str = f"[{roll_str}]"

        mod_str = f" + {result.modifier}" if result.modifier > 0 else ""
        mod_str = f" - {abs(result.modifier)}" if result.modifier < 0 else mod_str

        critical_str = ""
        if result.is_critical_hit:
            critical_str = " 🎉 CRITICAL HIT!"
        elif result.is_critical_miss:
            critical_str = " 💀 CRITICAL MISS!"

        desc_str = f" ({result.description})" if result.description else ""

        return f"rolled {result.dice_notation}{mode_str}{desc_str}: {roll_str}{mod_str} = **{result.total}**{critical_str}"

    def to_dict(self, result: DiceRollResult) -> dict:
        """Convert roll result to dictionary for JSON serialization."""
        return {
            "dice_notation": result.dice_notation,
            "rolls": result.rolls,
            "modifier": result.modifier,
            "total": result.total,
            "roll_type": result.roll_type.value,
            "mode": result.mode.value,
            "is_critical_hit": result.is_critical_hit,
            "is_critical_miss": result.is_critical_miss,
            "description": result.description,
            "message": self.format_roll_message(result),
        }


# Service instance
_dice_service: DiceService | None = None


def get_dice_service() -> DiceService:
    """Get dice service instance."""
    global _dice_service
    if _dice_service is None:
        _dice_service = DiceService()
    return _dice_service
