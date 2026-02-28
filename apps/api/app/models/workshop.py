"""Workshop Pydantic models for template content."""

from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.common import BaseResponseModel


# ============================================================================
# Template World Models
# ============================================================================


class TemplateWorldBase(BaseModel):
    """Base template world fields."""

    name: str = Field(..., min_length=1, max_length=100)
    slug: str | None = Field(None, max_length=100)
    description: str | None = Field(None, max_length=2000)
    theme: str = Field(default="fantasy", max_length=30)
    image: str | None = None
    cover_image: str | None = None
    authors_note: str | None = Field(None, max_length=2000)
    currencies: dict[str, Any] = Field(default_factory=dict)
    is_public: bool = False


class TemplateWorldCreate(TemplateWorldBase):
    """Template world creation request."""

    pass


class TemplateWorldUpdate(BaseModel):
    """Template world update request."""

    name: str | None = Field(None, min_length=1, max_length=100)
    slug: str | None = Field(None, max_length=100)
    description: str | None = Field(None, max_length=2000)
    theme: str | None = Field(None, max_length=30)
    image: str | None = None
    cover_image: str | None = None
    authors_note: str | None = Field(None, max_length=2000)
    currencies: dict[str, Any] | None = None
    is_public: bool | None = None


class TemplateWorldResponse(BaseResponseModel):
    """Template world response."""

    id: UUID
    profile_id: UUID
    name: str
    slug: str | None
    description: str | None
    theme: str
    image: str | None
    cover_image: str | None
    authors_note: str | None
    currencies: dict[str, Any]
    is_public: bool
    created_at: datetime
    updated_at: datetime


class TemplateWorldListResponse(BaseResponseModel):
    """Template world list item response."""

    id: UUID
    name: str
    slug: str | None
    description: str | None
    theme: str
    image: str | None
    cover_image: str | None
    is_public: bool
    created_at: datetime


# ============================================================================
# Template Character Models
# ============================================================================


class TemplateCharacterStats(BaseModel):
    """Character ability scores."""

    strength: int = Field(default=10, ge=1, le=30)
    dexterity: int = Field(default=10, ge=1, le=30)
    constitution: int = Field(default=10, ge=1, le=30)
    intelligence: int = Field(default=10, ge=1, le=30)
    wisdom: int = Field(default=10, ge=1, le=30)
    charisma: int = Field(default=10, ge=1, le=30)


class TemplateCharacterBase(BaseModel):
    """Base template character fields."""

    name: str = Field(..., min_length=1, max_length=50)
    slug: str | None = Field(None, max_length=60)
    image: str | None = None
    description: str | None = Field(None, max_length=2000)
    race: str | None = Field(None, max_length=30)
    class_: str | None = Field(None, alias="class", max_length=30)
    level: int = Field(default=1, ge=1, le=20)
    stats: TemplateCharacterStats | None = None
    hp: int = Field(default=10, ge=0)
    max_hp: int = Field(default=10, ge=1)
    ac: int = Field(default=10, ge=0)
    speed: int = Field(default=30, ge=0)
    initiative: int = Field(default=0)
    proficiency_bonus: int = Field(default=2, ge=2, le=6)
    skills: dict[str, int] = Field(default_factory=dict)
    saves: dict[str, int] = Field(default_factory=dict)
    backstory: str | None = Field(None, max_length=2000)
    pronouns: str | None = Field(None, max_length=20)
    aliases: str | None = Field(None, max_length=100)
    brief_description: str | None = Field(None, max_length=200)
    appearance: str | None = Field(None, max_length=500)
    personality: str | None = Field(None, max_length=500)
    mannerisms: str | None = Field(None, max_length=300)
    alignment: str | None = Field(None, max_length=20)
    is_public: bool = False


class TemplateCharacterCreate(TemplateCharacterBase):
    """Template character creation request."""

    pass


class TemplateCharacterUpdate(BaseModel):
    """Template character update request."""

    name: str | None = Field(None, min_length=1, max_length=50)
    slug: str | None = Field(None, max_length=60)
    image: str | None = None
    description: str | None = Field(None, max_length=2000)
    race: str | None = Field(None, max_length=30)
    class_: str | None = Field(None, alias="class", max_length=30)
    level: int | None = Field(None, ge=1, le=20)
    stats: TemplateCharacterStats | None = None
    hp: int | None = Field(None, ge=0)
    max_hp: int | None = Field(None, ge=1)
    ac: int | None = Field(None, ge=0)
    speed: int | None = Field(None, ge=0)
    initiative: int | None = None
    proficiency_bonus: int | None = Field(None, ge=2, le=6)
    skills: dict[str, int] | None = None
    saves: dict[str, int] | None = None
    backstory: str | None = Field(None, max_length=2000)
    pronouns: str | None = Field(None, max_length=20)
    aliases: str | None = Field(None, max_length=100)
    brief_description: str | None = Field(None, max_length=200)
    appearance: str | None = Field(None, max_length=500)
    personality: str | None = Field(None, max_length=500)
    mannerisms: str | None = Field(None, max_length=300)
    alignment: str | None = Field(None, max_length=20)
    is_public: bool | None = None


class TemplateCharacterResponse(BaseResponseModel):
    """Template character response."""

    id: UUID
    template_world_id: UUID
    name: str
    slug: str | None
    image: str | None
    description: str | None
    race: str | None
    class_: str | None = Field(None, alias="class")
    level: int
    stats: dict[str, Any]
    hp: int
    max_hp: int
    ac: int
    speed: int
    initiative: int
    proficiency_bonus: int
    skills: dict[str, Any]
    saves: dict[str, Any]
    backstory: str | None
    pronouns: str | None
    aliases: str | None
    brief_description: str | None
    appearance: str | None
    personality: str | None
    mannerisms: str | None
    alignment: str | None
    is_public: bool
    created_at: datetime
    updated_at: datetime


class TemplateCharacterListResponse(BaseResponseModel):
    """Template character list item response."""

    id: UUID
    name: str
    slug: str | None
    image: str | None
    race: str | None
    class_: str | None = Field(None, alias="class")
    level: int


# ============================================================================
# Template Area Models
# ============================================================================


class TemplateAreaBase(BaseModel):
    """Base template area fields."""

    name: str = Field(..., min_length=1, max_length=100)
    description: str | None = Field(None, max_length=2000)
    type: str = Field(default="location", max_length=30)
    image: str | None = None
    map_x: int | None = None
    map_y: int | None = None
    parent_area_id: UUID | None = None


class TemplateAreaCreate(TemplateAreaBase):
    """Template area creation request."""

    pass


class TemplateAreaUpdate(BaseModel):
    """Template area update request."""

    name: str | None = Field(None, min_length=1, max_length=100)
    description: str | None = Field(None, max_length=2000)
    type: str | None = Field(None, max_length=30)
    image: str | None = None
    map_x: int | None = None
    map_y: int | None = None
    parent_area_id: UUID | None = None


class TemplateAreaResponse(BaseResponseModel):
    """Template area response."""

    id: UUID
    template_world_id: UUID
    name: str
    description: str | None
    type: str
    image: str | None
    map_x: int | None
    map_y: int | None
    parent_area_id: UUID | None
    created_at: datetime
    updated_at: datetime


class TemplateAreaListResponse(BaseResponseModel):
    """Template area list item response."""

    id: UUID
    name: str
    description: str | None
    type: str
    image: str | None
    parent_area_id: UUID | None


# ============================================================================
# Template Page Models
# ============================================================================


class TemplatePageBase(BaseModel):
    """Base template page fields."""

    title: str = Field(..., min_length=1, max_length=200)
    slug: str | None = Field(None, max_length=220)
    content: str | None = None
    category: str = Field(default="lore", max_length=30)
    is_public: bool = False


class TemplatePageCreate(TemplatePageBase):
    """Template page creation request."""

    pass


class TemplatePageUpdate(BaseModel):
    """Template page update request."""

    title: str | None = Field(None, min_length=1, max_length=200)
    slug: str | None = Field(None, max_length=220)
    content: str | None = None
    category: str | None = Field(None, max_length=30)
    is_public: bool | None = None


class TemplatePageResponse(BaseResponseModel):
    """Template page response."""

    id: UUID
    template_world_id: UUID
    title: str
    slug: str | None
    content: str | None
    category: str
    is_public: bool
    created_at: datetime
    updated_at: datetime


class TemplatePageListResponse(BaseResponseModel):
    """Template page list item response."""

    id: UUID
    title: str
    slug: str | None
    category: str
    is_public: bool


# ============================================================================
# Template Quest Models
# ============================================================================


class TemplateQuestBase(BaseModel):
    """Base template quest fields."""

    title: str = Field(..., min_length=1, max_length=200)
    description: str | None = Field(None, max_length=2000)
    is_main: bool = False
    min_level: int = Field(default=1, ge=1, le=20)
    max_level: int | None = Field(None, ge=1, le=20)
    rewards: dict[str, Any] = Field(default_factory=dict)
    prerequisites: list[UUID] = Field(default_factory=list)


class TemplateQuestCreate(TemplateQuestBase):
    """Template quest creation request."""

    pass


class TemplateQuestUpdate(BaseModel):
    """Template quest update request."""

    title: str | None = Field(None, min_length=1, max_length=200)
    description: str | None = Field(None, max_length=2000)
    is_main: bool | None = None
    min_level: int | None = Field(None, ge=1, le=20)
    max_level: int | None = Field(None, ge=1, le=20)
    rewards: dict[str, Any] | None = None
    prerequisites: list[UUID] | None = None


class TemplateQuestResponse(BaseResponseModel):
    """Template quest response."""

    id: UUID
    template_world_id: UUID
    title: str
    description: str | None
    is_main: bool
    min_level: int
    max_level: int | None
    rewards: dict[str, Any]
    prerequisites: list[str]
    created_at: datetime
    updated_at: datetime


class TemplateQuestListResponse(BaseResponseModel):
    """Template quest list item response."""

    id: UUID
    title: str
    is_main: bool
    min_level: int
    max_level: int | None


# ============================================================================
# Template Race Models
# ============================================================================


class TemplateRaceBase(BaseModel):
    """Base template race fields."""

    name: str = Field(..., min_length=1, max_length=100)
    slug: str | None = Field(None, max_length=120)
    description: str | None = Field(None, max_length=2000)
    image: str | None = None
    bonuses: dict[str, int] = Field(default_factory=dict)
    traits: list[str] = Field(default_factory=list)
    languages: list[str] = Field(default_factory=list)
    speed: int = Field(default=30, ge=0)
    size: str = Field(default="medium", max_length=20)
    is_public: bool = False


class TemplateRaceCreate(TemplateRaceBase):
    """Template race creation request."""

    pass


class TemplateRaceUpdate(BaseModel):
    """Template race update request."""

    name: str | None = Field(None, min_length=1, max_length=100)
    slug: str | None = Field(None, max_length=120)
    description: str | None = Field(None, max_length=2000)
    image: str | None = None
    bonuses: dict[str, int] | None = None
    traits: list[str] | None = None
    languages: list[str] | None = None
    speed: int | None = Field(None, ge=0)
    size: str | None = Field(None, max_length=20)
    is_public: bool | None = None


class TemplateRaceResponse(BaseResponseModel):
    """Template race response."""

    id: UUID
    template_world_id: UUID
    name: str
    slug: str | None
    description: str | None
    image: str | None
    bonuses: dict[str, Any]
    traits: list[str]
    languages: list[str]
    speed: int
    size: str
    is_public: bool
    created_at: datetime
    updated_at: datetime


class TemplateRaceListResponse(BaseResponseModel):
    """Template race list item response."""

    id: UUID
    name: str
    slug: str | None
    size: str
    speed: int


# ============================================================================
# Template Class Models
# ============================================================================


class TemplateClassBase(BaseModel):
    """Base template class fields."""

    name: str = Field(..., min_length=1, max_length=100)
    slug: str | None = Field(None, max_length=120)
    description: str | None = Field(None, max_length=2000)
    image: str | None = None
    hit_die: str = Field(default="d8", max_length=10)
    primary_ability: list[str] = Field(default_factory=list)
    saving_throws: list[str] = Field(default_factory=list)
    armor_proficiencies: list[str] = Field(default_factory=list)
    weapon_proficiencies: list[str] = Field(default_factory=list)
    skill_choices: int = Field(default=2, ge=0)
    available_skills: list[str] = Field(default_factory=list)
    starting_equipment: dict[str, Any] = Field(default_factory=dict)
    is_public: bool = False


class TemplateClassCreate(TemplateClassBase):
    """Template class creation request."""

    pass


class TemplateClassUpdate(BaseModel):
    """Template class update request."""

    name: str | None = Field(None, min_length=1, max_length=100)
    slug: str | None = Field(None, max_length=120)
    description: str | None = Field(None, max_length=2000)
    image: str | None = None
    hit_die: str | None = Field(None, max_length=10)
    primary_ability: list[str] | None = None
    saving_throws: list[str] | None = None
    armor_proficiencies: list[str] | None = None
    weapon_proficiencies: list[str] | None = None
    skill_choices: int | None = Field(None, ge=0)
    available_skills: list[str] | None = None
    starting_equipment: dict[str, Any] | None = None
    is_public: bool | None = None


class TemplateClassResponse(BaseResponseModel):
    """Template class response."""

    id: UUID
    template_world_id: UUID
    name: str
    slug: str | None
    description: str | None
    image: str | None
    hit_die: str
    primary_ability: list[str]
    saving_throws: list[str]
    armor_proficiencies: list[str]
    weapon_proficiencies: list[str]
    skill_choices: int
    available_skills: list[str]
    starting_equipment: dict[str, Any]
    is_public: bool
    created_at: datetime
    updated_at: datetime


class TemplateClassListResponse(BaseResponseModel):
    """Template class list item response."""

    id: UUID
    name: str
    slug: str | None
    hit_die: str


# ============================================================================
# Template Faction Models
# ============================================================================


class TemplateFactionBase(BaseModel):
    """Base template faction fields."""

    name: str = Field(..., min_length=1, max_length=100)
    slug: str | None = Field(None, max_length=120)
    description: str | None = Field(None, max_length=2000)
    image: str | None = None
    type: str = Field(default="organization", max_length=30)
    alignment: str | None = Field(None, max_length=20)
    goals: str | None = Field(None, max_length=1000)
    leader: str | None = Field(None, max_length=100)
    headquarters: str | None = Field(None, max_length=100)
    is_public: bool = False


class TemplateFactionCreate(TemplateFactionBase):
    """Template faction creation request."""

    pass


class TemplateFactionUpdate(BaseModel):
    """Template faction update request."""

    name: str | None = Field(None, min_length=1, max_length=100)
    slug: str | None = Field(None, max_length=120)
    description: str | None = Field(None, max_length=2000)
    image: str | None = None
    type: str | None = Field(None, max_length=30)
    alignment: str | None = Field(None, max_length=20)
    goals: str | None = Field(None, max_length=1000)
    leader: str | None = Field(None, max_length=100)
    headquarters: str | None = Field(None, max_length=100)
    is_public: bool | None = None


class TemplateFactionResponse(BaseResponseModel):
    """Template faction response."""

    id: UUID
    template_world_id: UUID
    name: str
    slug: str | None
    description: str | None
    image: str | None
    type: str
    alignment: str | None
    goals: str | None
    leader: str | None
    headquarters: str | None
    is_public: bool
    created_at: datetime
    updated_at: datetime


class TemplateFactionListResponse(BaseResponseModel):
    """Template faction list item response."""

    id: UUID
    name: str
    slug: str | None
    type: str


# ============================================================================
# Template Monster Models
# ============================================================================


class TemplateMonsterBase(BaseModel):
    """Base template monster fields."""

    name: str = Field(..., min_length=1, max_length=100)
    slug: str | None = Field(None, max_length=120)
    description: str | None = Field(None, max_length=2000)
    image: str | None = None
    size: str = Field(default="medium", max_length=20)
    type: str = Field(default="humanoid", max_length=30)
    alignment: str | None = Field(None, max_length=20)
    armor_class: int = Field(default=10, ge=0)
    hit_points: int = Field(default=10, ge=0)
    hit_die: str = Field(default="1d8", max_length=20)
    speed: int = Field(default=30, ge=0)
    stats: dict[str, int] = Field(default_factory=dict)
    skills: dict[str, int] = Field(default_factory=dict)
    saves: dict[str, int] = Field(default_factory=dict)
    senses: list[str] = Field(default_factory=list)
    languages: list[str] = Field(default_factory=list)
    challenge_rating: str = Field(default="0", max_length=10)
    xp: int = Field(default=0, ge=0)
    actions: list[dict[str, Any]] = Field(default_factory=list)
    legendary_actions: list[dict[str, Any]] = Field(default_factory=list)
    special_abilities: list[dict[str, Any]] = Field(default_factory=list)
    is_public: bool = False


class TemplateMonsterCreate(TemplateMonsterBase):
    """Template monster creation request."""

    pass


class TemplateMonsterUpdate(BaseModel):
    """Template monster update request."""

    name: str | None = Field(None, min_length=1, max_length=100)
    slug: str | None = Field(None, max_length=120)
    description: str | None = Field(None, max_length=2000)
    image: str | None = None
    size: str | None = Field(None, max_length=20)
    type: str | None = Field(None, max_length=30)
    alignment: str | None = Field(None, max_length=20)
    armor_class: int | None = Field(None, ge=0)
    hit_points: int | None = Field(None, ge=0)
    hit_die: str | None = Field(None, max_length=20)
    speed: int | None = Field(None, ge=0)
    stats: dict[str, int] | None = None
    skills: dict[str, int] | None = None
    saves: dict[str, int] | None = None
    senses: list[str] | None = None
    languages: list[str] | None = None
    challenge_rating: str | None = Field(None, max_length=10)
    xp: int | None = Field(None, ge=0)
    actions: list[dict[str, Any]] | None = None
    legendary_actions: list[dict[str, Any]] | None = None
    special_abilities: list[dict[str, Any]] | None = None
    is_public: bool | None = None


class TemplateMonsterResponse(BaseResponseModel):
    """Template monster response."""

    id: UUID
    template_world_id: UUID
    name: str
    slug: str | None
    description: str | None
    image: str | None
    size: str
    type: str
    alignment: str | None
    armor_class: int
    hit_points: int
    hit_die: str
    speed: int
    stats: dict[str, Any]
    skills: dict[str, Any]
    saves: dict[str, Any]
    senses: list[str]
    languages: list[str]
    challenge_rating: str
    xp: int
    actions: list[dict[str, Any]]
    legendary_actions: list[dict[str, Any]]
    special_abilities: list[dict[str, Any]]
    is_public: bool
    created_at: datetime
    updated_at: datetime


class TemplateMonsterListResponse(BaseResponseModel):
    """Template monster list item response."""

    id: UUID
    name: str
    slug: str | None
    size: str
    type: str
    challenge_rating: str


# ============================================================================
# Template Item Models
# ============================================================================


class TemplateItemBase(BaseModel):
    """Base template item fields."""

    name: str = Field(..., min_length=1, max_length=100)
    slug: str | None = Field(None, max_length=120)
    description: str | None = Field(None, max_length=2000)
    image: str | None = None
    type: str = Field(..., max_length=30)
    subtype: str | None = Field(None, max_length=30)
    rarity: str = Field(default="common", max_length=20)
    requires_attunement: bool = False
    weight: float = Field(default=0, ge=0)
    cost: str | None = Field(None, max_length=50)
    damage: str | None = Field(None, max_length=20)
    damage_type: str | None = Field(None, max_length=20)
    armor_class: int | None = Field(None, ge=0)
    properties: dict[str, Any] = Field(default_factory=dict)
    effects: list[dict[str, Any]] = Field(default_factory=list)
    is_public: bool = False


class TemplateItemCreate(TemplateItemBase):
    """Template item creation request."""

    pass


class TemplateItemUpdate(BaseModel):
    """Template item update request."""

    name: str | None = Field(None, min_length=1, max_length=100)
    slug: str | None = Field(None, max_length=120)
    description: str | None = Field(None, max_length=2000)
    image: str | None = None
    type: str | None = Field(None, max_length=30)
    subtype: str | None = Field(None, max_length=30)
    rarity: str | None = Field(None, max_length=20)
    requires_attunement: bool | None = None
    weight: float | None = Field(None, ge=0)
    cost: str | None = Field(None, max_length=50)
    damage: str | None = Field(None, max_length=20)
    damage_type: str | None = Field(None, max_length=20)
    armor_class: int | None = Field(None, ge=0)
    properties: dict[str, Any] | None = None
    effects: list[dict[str, Any]] | None = None
    is_public: bool | None = None


class TemplateItemResponse(BaseResponseModel):
    """Template item response."""

    id: UUID
    template_world_id: UUID
    name: str
    slug: str | None
    description: str | None
    image: str | None
    type: str
    subtype: str | None
    rarity: str
    requires_attunement: bool
    weight: float
    cost: str | None
    damage: str | None
    damage_type: str | None
    armor_class: int | None
    properties: dict[str, Any]
    effects: list[dict[str, Any]]
    is_public: bool
    created_at: datetime
    updated_at: datetime


class TemplateItemListResponse(BaseResponseModel):
    """Template item list item response."""

    id: UUID
    name: str
    slug: str | None
    type: str
    rarity: str


# ============================================================================
# Template Spell Models
# ============================================================================


class TemplateSpellBase(BaseModel):
    """Base template spell fields."""

    name: str = Field(..., min_length=1, max_length=100)
    slug: str | None = Field(None, max_length=120)
    description: str | None = Field(None, max_length=2000)
    level: int = Field(default=0, ge=0, le=9)
    school: str = Field(default="evocation", max_length=30)
    casting_time: str = Field(default="1 action", max_length=50)
    range: str = Field(default="touch", max_length=50)
    components: list[str] = Field(default_factory=list)
    material: str | None = Field(None, max_length=200)
    duration: str = Field(default="instantaneous", max_length=50)
    concentration: bool = False
    ritual: bool = False
    classes: list[str] = Field(default_factory=list)
    damage: str | None = Field(None, max_length=20)
    damage_type: str | None = Field(None, max_length=20)
    save: str | None = Field(None, max_length=20)
    higher_levels: str | None = Field(None, max_length=500)
    is_public: bool = False


class TemplateSpellCreate(TemplateSpellBase):
    """Template spell creation request."""

    pass


class TemplateSpellUpdate(BaseModel):
    """Template spell update request."""

    name: str | None = Field(None, min_length=1, max_length=100)
    slug: str | None = Field(None, max_length=120)
    description: str | None = Field(None, max_length=2000)
    level: int | None = Field(None, ge=0, le=9)
    school: str | None = Field(None, max_length=30)
    casting_time: str | None = Field(None, max_length=50)
    range: str | None = Field(None, max_length=50)
    components: list[str] | None = None
    material: str | None = Field(None, max_length=200)
    duration: str | None = Field(None, max_length=50)
    concentration: bool | None = None
    ritual: bool | None = None
    classes: list[str] | None = None
    damage: str | None = Field(None, max_length=20)
    damage_type: str | None = Field(None, max_length=20)
    save: str | None = Field(None, max_length=20)
    higher_levels: str | None = Field(None, max_length=500)
    is_public: bool | None = None


class TemplateSpellResponse(BaseResponseModel):
    """Template spell response."""

    id: UUID
    template_world_id: UUID
    name: str
    slug: str | None
    description: str | None
    level: int
    school: str
    casting_time: str
    range: str
    components: list[str]
    material: str | None
    duration: str
    concentration: bool
    ritual: bool
    classes: list[str]
    damage: str | None
    damage_type: str | None
    save: str | None
    higher_levels: str | None
    is_public: bool
    created_at: datetime
    updated_at: datetime


class TemplateSpellListResponse(BaseResponseModel):
    """Template spell list item response."""

    id: UUID
    name: str
    slug: str | None
    level: int
    school: str


# ============================================================================
# Template Feat Models
# ============================================================================


class TemplateFeatBase(BaseModel):
    """Base template feat fields."""

    name: str = Field(..., min_length=1, max_length=100)
    slug: str | None = Field(None, max_length=120)
    description: str | None = Field(None, max_length=2000)
    prerequisite: str | None = Field(None, max_length=200)
    ability_increase: str | None = Field(None, max_length=50)
    benefits: list[dict[str, Any]] = Field(default_factory=list)
    is_public: bool = False


class TemplateFeatCreate(TemplateFeatBase):
    """Template feat creation request."""

    pass


class TemplateFeatUpdate(BaseModel):
    """Template feat update request."""

    name: str | None = Field(None, min_length=1, max_length=100)
    slug: str | None = Field(None, max_length=120)
    description: str | None = Field(None, max_length=2000)
    prerequisite: str | None = Field(None, max_length=200)
    ability_increase: str | None = Field(None, max_length=50)
    benefits: list[dict[str, Any]] | None = None
    is_public: bool | None = None


class TemplateFeatResponse(BaseResponseModel):
    """Template feat response."""

    id: UUID
    template_world_id: UUID
    name: str
    slug: str | None
    description: str | None
    prerequisite: str | None
    ability_increase: str | None
    benefits: list[dict[str, Any]]
    is_public: bool
    created_at: datetime
    updated_at: datetime


class TemplateFeatListResponse(BaseResponseModel):
    """Template feat list item response."""

    id: UUID
    name: str
    slug: str | None
    prerequisite: str | None


# ============================================================================
# BASE ENTITY MODELS (World-independent content library)
# ============================================================================


# Base Character Models
class BaseCharacterCreate(BaseModel):
    """Base character creation request."""

    name: str = Field(..., min_length=1, max_length=50)
    description: str | None = Field(None, max_length=2000)
    race: str | None = Field(None, max_length=30)
    class_: str | None = Field(None, alias="class", max_length=30)
    level: int = Field(default=1, ge=1, le=20)
    hp: int = Field(default=10, ge=0)
    max_hp: int = Field(default=10, ge=1)
    ac: int = Field(default=10, ge=0)
    speed: int = Field(default=30, ge=0)
    backstory: str | None = Field(None, max_length=2000)
    pronouns: str | None = Field(None, max_length=20)
    alignment: str | None = Field(None, max_length=20)
    is_public: bool = False

    model_config = {"populate_by_name": True}


class BaseCharacterResponse(BaseResponseModel):
    """Base character response."""

    id: UUID
    profile_id: UUID
    name: str
    description: str | None
    race: str | None
    class_: str | None = Field(None, alias="class")
    level: int
    hp: int
    max_hp: int
    ac: int
    speed: int
    backstory: str | None
    pronouns: str | None
    alignment: str | None
    is_public: bool
    created_at: datetime
    updated_at: datetime


# Base Race Models
class BaseRaceCreate(BaseModel):
    """Base race creation request."""

    name: str = Field(..., min_length=1, max_length=100)
    description: str | None = Field(None, max_length=2000)
    bonuses: dict[str, int] = Field(default_factory=dict)
    traits: list[str] = Field(default_factory=list)
    languages: list[str] = Field(default_factory=list)
    speed: int = Field(default=30, ge=0)
    size: str = Field(default="medium", max_length=20)
    is_public: bool = False


class BaseRaceResponse(BaseResponseModel):
    """Base race response."""

    id: UUID
    profile_id: UUID
    name: str
    description: str | None
    bonuses: dict[str, Any]
    traits: list[str]
    languages: list[str]
    speed: int
    size: str
    is_public: bool
    created_at: datetime
    updated_at: datetime


# Base Class Models
class BaseClassCreate(BaseModel):
    """Base class creation request."""

    name: str = Field(..., min_length=1, max_length=100)
    description: str | None = Field(None, max_length=2000)
    hit_die: str = Field(default="d8", max_length=10)
    primary_ability: list[str] = Field(default_factory=list)
    saving_throws: list[str] = Field(default_factory=list)
    armor_proficiencies: list[str] = Field(default_factory=list)
    weapon_proficiencies: list[str] = Field(default_factory=list)
    skill_choices: int = Field(default=2, ge=0)
    available_skills: list[str] = Field(default_factory=list)
    is_public: bool = False


class BaseClassResponse(BaseResponseModel):
    """Base class response."""

    id: UUID
    profile_id: UUID
    name: str
    description: str | None
    hit_die: str
    primary_ability: list[str]
    saving_throws: list[str]
    armor_proficiencies: list[str]
    weapon_proficiencies: list[str]
    skill_choices: int
    available_skills: list[str]
    is_public: bool
    created_at: datetime
    updated_at: datetime


# Base Faction Models
class BaseFactionCreate(BaseModel):
    """Base faction creation request."""

    name: str = Field(..., min_length=1, max_length=100)
    description: str | None = Field(None, max_length=2000)
    type: str = Field(default="organization", max_length=30)
    alignment: str | None = Field(None, max_length=20)
    goals: str | None = Field(None, max_length=1000)
    leader: str | None = Field(None, max_length=100)
    headquarters: str | None = Field(None, max_length=100)
    is_public: bool = False


class BaseFactionResponse(BaseResponseModel):
    """Base faction response."""

    id: UUID
    profile_id: UUID
    name: str
    description: str | None
    type: str
    alignment: str | None
    goals: str | None
    leader: str | None
    headquarters: str | None
    is_public: bool
    created_at: datetime
    updated_at: datetime


# Base Monster Models
class BaseMonsterCreate(BaseModel):
    """Base monster creation request."""

    name: str = Field(..., min_length=1, max_length=100)
    description: str | None = Field(None, max_length=2000)
    size: str = Field(default="medium", max_length=20)
    type: str = Field(default="humanoid", max_length=30)
    alignment: str | None = Field(None, max_length=20)
    armor_class: int = Field(default=10, ge=0)
    hit_points: int = Field(default=10, ge=0)
    speed: int = Field(default=30, ge=0)
    challenge_rating: str = Field(default="0", max_length=10)
    is_public: bool = False


class BaseMonsterResponse(BaseResponseModel):
    """Base monster response."""

    id: UUID
    profile_id: UUID
    name: str
    description: str | None
    size: str
    type: str
    alignment: str | None
    armor_class: int
    hit_points: int
    speed: int
    challenge_rating: str
    is_public: bool
    created_at: datetime
    updated_at: datetime


# Base Item Models
class BaseItemCreate(BaseModel):
    """Base item creation request."""

    name: str = Field(..., min_length=1, max_length=100)
    description: str | None = Field(None, max_length=2000)
    type: str = Field(..., max_length=30)
    rarity: str = Field(default="common", max_length=20)
    requires_attunement: bool = False
    is_public: bool = False


class BaseItemResponse(BaseResponseModel):
    """Base item response."""

    id: UUID
    profile_id: UUID
    name: str
    description: str | None
    type: str
    rarity: str
    requires_attunement: bool
    is_public: bool
    created_at: datetime
    updated_at: datetime


# Base Spell Models
class BaseSpellCreate(BaseModel):
    """Base spell creation request."""

    name: str = Field(..., min_length=1, max_length=100)
    description: str | None = Field(None, max_length=2000)
    level: int = Field(default=0, ge=0, le=9)
    school: str = Field(default="evocation", max_length=30)
    casting_time: str = Field(default="1 action", max_length=50)
    range: str = Field(default="touch", max_length=50)
    duration: str = Field(default="instantaneous", max_length=50)
    is_public: bool = False


class BaseSpellResponse(BaseResponseModel):
    """Base spell response."""

    id: UUID
    profile_id: UUID
    name: str
    description: str | None
    level: int
    school: str
    casting_time: str
    range: str
    duration: str
    is_public: bool
    created_at: datetime
    updated_at: datetime


# Base Feat Models
class BaseFeatCreate(BaseModel):
    """Base feat creation request."""

    name: str = Field(..., min_length=1, max_length=100)
    description: str | None = Field(None, max_length=2000)
    prerequisite: str | None = Field(None, max_length=200)
    is_public: bool = False


class BaseFeatResponse(BaseResponseModel):
    """Base feat response."""

    id: UUID
    profile_id: UUID
    name: str
    description: str | None
    prerequisite: str | None
    is_public: bool
    created_at: datetime
    updated_at: datetime
