"""Project Pydantic models."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.common import BaseResponseModel


class ProjectBase(BaseModel):
    """Base project fields."""

    name: str = Field(..., min_length=1, max_length=100)
    description: str | None = Field(None, max_length=500)


class ProjectCreate(ProjectBase):
    """Project creation request."""

    workspace_id: UUID


class ProjectUpdate(BaseModel):
    """Project update request."""

    name: str | None = Field(None, min_length=1, max_length=100)
    description: str | None = Field(None, max_length=500)
    settings: dict | None = None


class ProjectResponse(BaseResponseModel):
    """Project response."""

    id: UUID
    workspace_id: UUID
    name: str
    description: str | None
    settings: dict
    created_by: UUID
    created_at: datetime
    updated_at: datetime


class ProjectListResponse(BaseResponseModel):
    """Project list item response."""

    id: UUID
    name: str
    description: str | None
    created_at: datetime
