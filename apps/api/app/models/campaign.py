"""Campaign Pydantic models."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.common import BaseResponseModel


class CampaignBase(BaseModel):
    """Base campaign fields."""

    name: str = Field(..., min_length=1, max_length=100)
    description: str | None = Field(None, max_length=1000)
    world_id: UUID | None = None


class CampaignCreate(CampaignBase):
    """Campaign creation request."""

    workspace_id: UUID
    project_id: UUID | None = None


class CampaignUpdate(BaseModel):
    """Campaign update request."""

    name: str | None = Field(None, min_length=1, max_length=100)
    description: str | None = Field(None, max_length=1000)
    status: str | None = Field(None, pattern=r"^(draft|active|completed|archived)$")
    world_id: UUID | None = None
    settings: dict | None = None


class CampaignResponse(BaseResponseModel):
    """Campaign response."""

    id: UUID
    workspace_id: UUID
    project_id: UUID | None
    name: str
    description: str | None
    world_id: UUID | None
    status: str
    settings: dict
    created_by: UUID
    created_at: datetime
    updated_at: datetime


class CampaignListResponse(BaseResponseModel):
    """Campaign list item response."""

    id: UUID
    name: str
    description: str | None
    status: str
    created_at: datetime
