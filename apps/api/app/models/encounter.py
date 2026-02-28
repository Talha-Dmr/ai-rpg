"""Encounter Pydantic models for turn-based combat."""

from datetime import datetime
from enum import Enum
from typing import Any
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.common import BaseResponseModel


class EncounterState(str, Enum):
    """States of an encounter."""

    SETUP = "setup"
    ACTIVE = "active"
    COMPLETED = "completed"


class CombatantType(str, Enum):
    """Types of combatants in an encounter."""

    PLAYER = "player"
    NPC = "npc"
    MONSTER = "monster"


class CombatantStatus(str, Enum):
    """Health status of a combatant."""

    UNSCATHED = "unscathed"
    MINOR_INJURIES = "minor_injuries"
    BLOODIED = "bloodied"
    CRITICAL = "critical"
    DEAD = "dead"


class Combatant(BaseModel):
    """A combatant in an encounter."""

    id: str
    name: str
    type: CombatantType
    initiative: int
    hp: int
    max_hp: int
    ac: int
    is_player: bool
    status: CombatantStatus = CombatantStatus.UNSCATHED
    conditions: list[str] = Field(default_factory=list)
    # Reference to character/monster ID if applicable
    entity_id: UUID | None = None
    # Image/avatar
    avatar_url: str | None = None


class StartEncounterRequest(BaseModel):
    """Request to start a new encounter."""

    request_id: str
    event_choice_roll_id: str | None = None
    is_multiplayer: bool = False
    # Optional pre-defined combatants (for testing/custom encounters)
    combatants: list[Combatant] | None = None


class EndTurnRequest(BaseModel):
    """Request to end a player's turn."""

    request_id: str
    entity_id: str
    current_turn_entity_id: str


class RunNPCTurnRequest(BaseModel):
    """Request to run an NPC's turn."""

    request_id: str
    is_multiplayer: bool = False
    current_turn_entity_id: str


class ApplyDamageRequest(BaseModel):
    """Request to apply damage to a combatant."""

    combatant_id: str
    damage: int
    damage_type: str | None = None


class HealRequest(BaseModel):
    """Request to heal a combatant."""

    combatant_id: str
    amount: int


class EncounterResponse(BaseResponseModel):
    """Full encounter state response."""

    id: UUID
    campaign_id: UUID
    state: str
    round: int
    current_turn_index: int
    combatants: list[dict[str, Any]]
    turn_order: list[str]
    created_at: datetime
    updated_at: datetime

    @property
    def current_combatant(self) -> dict[str, Any] | None:
        """Get the current combatant whose turn it is."""
        if not self.combatants or self.current_turn_index >= len(
            self.combatants
        ):
            return None
        # Turn order contains IDs, find the combatant
        if self.current_turn_index < len(self.turn_order):
            current_id = self.turn_order[self.current_turn_index]
            for c in self.combatants:
                if c.get("id") == current_id:
                    return c
        return None


class EncounterListResponse(BaseResponseModel):
    """Encounter list item response."""

    id: UUID
    campaign_id: UUID
    state: str
    round: int
    created_at: datetime


class NPCTurnResult(BaseModel):
    """Result of running an NPC turn."""

    encounter: EncounterResponse
    action_description: str
    gm_event_id: UUID | None = None


class EncounterStartResult(BaseModel):
    """Result of starting an encounter."""

    encounter: EncounterResponse
    initiative_rolls: list[dict[str, Any]]
