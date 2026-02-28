"""Party and lobby management Pydantic models."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.common import BaseResponseModel


# ============================================================================
# Campaign Profile (Party Membership)
# ============================================================================


class CampaignProfileBase(BaseModel):
    """Base campaign profile fields."""

    role: str = Field(default="player", pattern=r"^(host|admin|player)$")


class CampaignProfileCreate(CampaignProfileBase):
    """Campaign profile creation request (internal use)."""

    campaign_id: UUID
    user_id: UUID
    character_id: UUID | None = None


class CampaignProfileUpdate(BaseModel):
    """Campaign profile update request."""

    character_id: UUID | None = None
    role: str | None = Field(None, pattern=r"^(host|admin|player)$")


class CampaignProfileResponse(BaseResponseModel):
    """Campaign profile response."""

    id: UUID
    campaign_id: UUID
    user_id: UUID
    character_id: UUID | None
    role: str
    joined_at: datetime


# ============================================================================
# Join Campaign
# ============================================================================


class JoinCampaignRequest(BaseModel):
    """Join campaign via invite code."""

    invite_code: str = Field(..., min_length=6, max_length=32)


class JoinCampaignResponse(BaseResponseModel):
    """Response after successfully joining a campaign."""

    campaign_id: UUID
    campaign_name: str
    role: str
    invite_code: str


# ============================================================================
# Select Character
# ============================================================================


class SelectCharacterRequest(BaseModel):
    """Select a character for the campaign."""

    character_id: UUID


class SelectCharacterResponse(BaseResponseModel):
    """Response after selecting a character."""

    profile_id: UUID
    campaign_id: UUID
    character_id: UUID
    character_name: str


# ============================================================================
# Lobby
# ============================================================================


class LobbyMemberCharacter(BaseModel):
    """Character info in lobby member."""

    id: UUID
    name: str
    race: str | None
    class_name: str | None = Field(None, alias="class")
    level: int
    avatar_url: str | None

    model_config = {"populate_by_name": True}


class LobbyMember(BaseResponseModel):
    """Lobby member with optional character info."""

    id: UUID
    user_id: UUID
    role: str
    joined_at: datetime
    character: LobbyMemberCharacter | None = None


class LobbyCampaignInfo(BaseResponseModel):
    """Campaign info for lobby."""

    id: UUID
    name: str
    description: str | None
    status: str
    invite_code: str
    world_id: UUID | None


class LobbyResponse(BaseResponseModel):
    """Full lobby response."""

    campaign: LobbyCampaignInfo
    members: list[LobbyMember]
    available_characters: list[LobbyMemberCharacter]


# ============================================================================
# Invite Code
# ============================================================================


class RegenerateInviteResponse(BaseResponseModel):
    """Response after regenerating invite code."""

    campaign_id: UUID
    invite_code: str


# ============================================================================
# Kick Member
# ============================================================================


class KickMemberResponse(BaseResponseModel):
    """Response after kicking a member."""

    kicked_user_id: UUID
    campaign_id: UUID
    message: str
