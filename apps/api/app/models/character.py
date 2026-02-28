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


class CharacterSkills(BaseModel):
    """Character skill modifiers (final values including proficiency)."""

    acrobatics: int = Field(default=0)
    animal_handling: int = Field(default=0)
    arcana: int = Field(default=0)
    athletics: int = Field(default=0)
    deception: int = Field(default=0)
    history: int = Field(default=0)
    insight: int = Field(default=0)
    intimidation: int = Field(default=0)
    investigation: int = Field(default=0)
    medicine: int = Field(default=0)
    nature: int = Field(default=0)
    perception: int = Field(default=0)
    performance: int = Field(default=0)
    persuasion: int = Field(default=0)
    religion: int = Field(default=0)
    sleight_of_hand: int = Field(default=0)
    stealth: int = Field(default=0)
    survival: int = Field(default=0)


class CharacterSaves(BaseModel):
    """Character saving throw modifiers (final values including proficiency)."""

    save_str: int = Field(default=0)
    save_dex: int = Field(default=0)
    save_con: int = Field(default=0)
    save_int: int = Field(default=0)
    save_wis: int = Field(default=0)
    save_cha: int = Field(default=0)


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
    speed: int = Field(default=30, ge=0)
    initiative: int = Field(default=0)
    proficiency_bonus: int = Field(default=2, ge=2, le=6)
    skills: CharacterSkills | None = None
    saves: CharacterSaves | None = None
    backstory: str | None = Field(None, max_length=2000)
    avatar_url: str | None = None
    is_public: bool = False
    # Roleplay fields
    pronouns: str | None = Field(None, max_length=20)
    aliases: str | None = Field(None, max_length=100)
    brief_description: str | None = Field(None, max_length=200)
    appearance: str | None = Field(None, max_length=500)
    personality: str | None = Field(None, max_length=500)
    mannerisms: str | None = Field(None, max_length=300)
    # Game mechanics
    xp: int = Field(default=0, ge=0)
    hit_dice_available: int | None = Field(None, ge=0)
    alignment: str | None = Field(None, max_length=20)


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
    speed: int | None = Field(None, ge=0)
    initiative: int | None = None
    proficiency_bonus: int | None = Field(None, ge=2, le=6)
    skills: CharacterSkills | None = None
    saves: CharacterSaves | None = None
    backstory: str | None = Field(None, max_length=2000)
    avatar_url: str | None = None
    is_public: bool | None = None
    # Roleplay fields
    pronouns: str | None = Field(None, max_length=20)
    aliases: str | None = Field(None, max_length=100)
    brief_description: str | None = Field(None, max_length=200)
    appearance: str | None = Field(None, max_length=500)
    personality: str | None = Field(None, max_length=500)
    mannerisms: str | None = Field(None, max_length=300)
    # Game mechanics
    xp: int | None = Field(None, ge=0)
    hit_dice_available: int | None = Field(None, ge=0)
    alignment: str | None = Field(None, max_length=20)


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
    speed: int
    initiative: int
    proficiency_bonus: int
    skills: dict
    saves: dict
    backstory: str | None
    avatar_url: str | None
    is_public: bool
    # Roleplay fields
    pronouns: str | None
    aliases: str | None
    brief_description: str | None
    appearance: str | None
    personality: str | None
    mannerisms: str | None
    # Game mechanics
    xp: int
    hit_dice_available: int | None
    alignment: str | None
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
