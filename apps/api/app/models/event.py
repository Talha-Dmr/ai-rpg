"""Event Pydantic models for game events."""

from datetime import datetime
from enum import Enum
from typing import Any
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.common import BaseResponseModel


class EventType(str, Enum):
    """Types of game events."""

    USER_ACTION = "user_action"
    GM_RESPONSE = "gm_response"
    SYSTEM = "system"
    DICE_ROLL = "dice_roll"


class EventCreate(BaseModel):
    """Event creation request."""

    type: EventType = EventType.USER_ACTION
    content: str = Field(..., min_length=1, max_length=5000)
    metadata: dict[str, Any] = Field(default_factory=dict)


class EventUpdate(BaseModel):
    """Event update request (limited fields)."""

    metadata: dict[str, Any] | None = None


class EventResponse(BaseResponseModel):
    """Event response model."""

    id: UUID
    campaign_id: UUID
    type: str
    content: str
    metadata: dict[str, Any]
    created_by: UUID | None
    created_at: datetime


class EventListResponse(BaseResponseModel):
    """Event list item response."""

    id: UUID
    campaign_id: UUID
    type: str
    content: str
    created_at: datetime


class CreateEventResult(BaseModel):
    """Result of creating an event (with optional GM response)."""

    user_event: EventResponse
    gm_event: EventResponse | None = None


# Dice Roll Models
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


class DiceRollRequest(BaseModel):
    """Request to roll dice."""

    # For d20 rolls
    roll_type: RollType = RollType.CUSTOM
    mode: RollMode = RollMode.NORMAL
    modifier: int = 0
    description: str = ""

    # For custom dice notation (e.g., "2d6+3")
    dice_notation: str | None = None

    # For damage rolls
    is_critical: bool = False


class DiceRollResult(BaseModel):
    """Result of a dice roll."""

    dice_notation: str
    rolls: list[int]
    modifier: int
    total: int
    roll_type: str
    mode: str
    is_critical_hit: bool = False
    is_critical_miss: bool = False
    description: str = ""
    message: str = ""


class DiceRollEventResult(BaseModel):
    """Result of creating a dice roll event."""

    roll_event: EventResponse
    gm_event: EventResponse | None = None
