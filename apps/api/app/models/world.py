"""World Pydantic models for template worlds browsing."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.common import BaseResponseModel


class WorldMetrics(BaseModel):
    """Social metrics for a world."""

    plays: int = 0
    likes: int = 0
    clones: int = 0


class WorldCreator(BaseModel):
    """Creator info for a world."""

    id: UUID | None = None
    name: str
    avatar: str | None = None


class TemplateWorldBase(BaseModel):
    """Base template world fields."""

    name: str = Field(..., min_length=1, max_length=100)
    description: str | None = Field(None, max_length=2000)
    theme: str | None = Field(None, max_length=50)
    image: str | None = Field(None, max_length=500)
    authors_note: str | None = Field(None, max_length=1000)


class TemplateWorldResponse(BaseResponseModel):
    """Full template world response with all details."""

    id: UUID
    name: str
    description: str | None
    theme: str | None
    image: str | None
    authors_note: str | None
    is_public: bool
    profile_id: UUID
    creator: WorldCreator | None = None
    metrics: WorldMetrics = WorldMetrics()
    created_at: datetime
    updated_at: datetime


class TemplateWorldListItem(BaseResponseModel):
    """Lightweight world for list views."""

    id: UUID
    name: str
    description: str | None
    theme: str | None
    image: str | None
    creator: WorldCreator | None = None
    metrics: WorldMetrics = WorldMetrics()
    is_featured: bool = False
    created_at: datetime


class WorldCharacter(BaseModel):
    """Character preview in world content."""

    id: UUID
    name: str
    race: str | None = None
    character_class: str | None = None
    level: int = 1
    brief_description: str | None = None
    image: str | None = None


class WorldQuest(BaseModel):
    """Quest preview in world content."""

    id: UUID
    name: str
    description: str | None = None
    type: str | None = None
    is_main: bool = False


class WorldArea(BaseModel):
    """Area preview in world content."""

    id: UUID
    name: str
    description: str | None = None
    type: str | None = None
    image: str | None = None


class WorldLore(BaseModel):
    """Lore entry preview in world content."""

    id: UUID
    name: str
    content: str | None = None
    category: str | None = None


class WorldContentResponse(BaseResponseModel):
    """World content with characters, quests, areas, and lore."""

    characters: list[WorldCharacter] = []
    quests: list[WorldQuest] = []
    areas: list[WorldArea] = []
    lore: list[WorldLore] = []


class WorldListParams(BaseModel):
    """Parameters for listing worlds."""

    search: str | None = None
    theme: str | None = None
    sort: str = Field(default="popular", pattern=r"^(popular|new|name)$")
    limit: int = Field(default=20, ge=1, le=100)
    offset: int = Field(default=0, ge=0)
