"""Character Pydantic models."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.common import BaseResponseModel


class CharacterStats(BaseModel):
    """Character ability scores."""

    strength: int = Field(default=10, ge=1, le=30, alias="str")
    dexterity: int = Field(default=10, ge=1, le=30, alias="dex")
    constitution: int = Field(default=10, ge=1, le=30, alias="con")
    intelligence: int = Field(default=10, ge=1, le=30, alias="int")
    wisdom: int = Field(default=10, ge=1, le=30, alias="wis")
    charisma: int = Field(default=10, ge=1, le=30, alias="cha")

    model_config = {"populate_by_name": True}


class CharacterBase(BaseModel):
    """Base character fields."""

    name: str = Field(..., min_length=1, max_length=50)
    race: str | None = Field(None, max_length=30)
    class_: str | None = Field(None, alias="class", max_length=30)
    level: int = Field(default=1, ge=1, le=20)
    stats: CharacterStats | None = None
    hp: int = Field(default=10, ge=0)
    max_hp: int = Field(default=10, ge=1)
    ac: int = Field(default=10, ge=0)
    backstory: str | None = Field(None, max_length=2000)
    avatar_url: str | None = None
    is_public: bool = False


class CharacterCreate(CharacterBase):
    """Character creation request."""

    campaign_id: UUID


class CharacterUpdate(BaseModel):
    """Character update request."""

    name: str | None = Field(None, min_length=1, max_length=50)
    race: str | None = Field(None, max_length=30)
    class_: str | None = Field(None, alias="class", max_length=30)
    level: int | None = Field(None, ge=1, le=20)
    stats: CharacterStats | None = None
    hp: int | None = Field(None, ge=0)
    max_hp: int | None = Field(None, ge=1)
    ac: int | None = Field(None, ge=0)
    backstory: str | None = Field(None, max_length=2000)
    avatar_url: str | None = None
    is_public: bool | None = None


class CharacterResponse(BaseResponseModel):
    """Character response."""

    id: UUID
    campaign_id: UUID
    user_id: UUID
    name: str
    race: str | None
    class_: str | None = Field(None, alias="class")
    level: int
    stats: dict
    hp: int
    max_hp: int
    ac: int
    backstory: str | None
    avatar_url: str | None
    is_public: bool
    created_at: datetime
    updated_at: datetime


class CharacterListResponse(BaseResponseModel):
    """Character list item response."""

    id: UUID
    name: str
    race: str | None
    class_: str | None = Field(None, alias="class")
    level: int
    avatar_url: str | None
