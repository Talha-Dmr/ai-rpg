"""Workspace Pydantic models."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.common import BaseResponseModel


class WorkspaceBase(BaseModel):
    """Base workspace fields."""

    name: str = Field(..., min_length=1, max_length=100)
    slug: str = Field(..., min_length=1, max_length=50, pattern=r"^[a-z0-9-]+$")


class WorkspaceCreate(WorkspaceBase):
    """Workspace creation request."""

    pass


class WorkspaceUpdate(BaseModel):
    """Workspace update request."""

    name: str | None = Field(None, min_length=1, max_length=100)
    plan: str | None = Field(None, pattern=r"^(free|pro|enterprise)$")


class WorkspaceMember(BaseResponseModel):
    """Workspace member response."""

    user_id: UUID
    role: str
    joined_at: datetime


class WorkspaceResponse(BaseResponseModel):
    """Workspace response."""

    id: UUID
    name: str
    slug: str
    plan: str
    created_at: datetime
    updated_at: datetime
    role: str | None = None  # Current user's role in this workspace


class WorkspaceListResponse(BaseResponseModel):
    """Workspace list item response."""

    id: UUID
    name: str
    slug: str
    plan: str
    role: str
    created_at: datetime


class WorkspaceInvite(BaseModel):
    """Workspace invite request."""

    email: str = Field(..., pattern=r"^[^@]+@[^@]+\.[^@]+$")
    role: str = Field(default="member", pattern=r"^(admin|member)$")
