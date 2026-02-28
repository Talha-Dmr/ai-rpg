"""Profile and notification Pydantic models."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.common import BaseResponseModel


# ============================================================================
# Profile
# ============================================================================


class ProfileBase(BaseModel):
    """Base profile fields."""

    display_name: str | None = Field(None, max_length=100)
    username: str | None = Field(None, max_length=50, pattern=r"^[a-zA-Z0-9_]+$")
    bio: str | None = Field(None, max_length=500)
    avatar_url: str | None = None


class ProfileUpdate(ProfileBase):
    """Profile update request."""

    preferences: dict | None = None


class ProfileResponse(BaseResponseModel):
    """Profile response."""

    id: UUID
    username: str | None
    display_name: str | None
    avatar_url: str | None
    bio: str | None
    preferences: dict
    created_at: datetime
    updated_at: datetime


# ============================================================================
# Notifications
# ============================================================================


class NotificationType:
    """Notification type constants."""

    INVITE = "invite"
    MENTION = "mention"
    SYSTEM = "system"
    COMBAT = "combat"
    LEVEL_UP = "level_up"
    ACHIEVEMENT = "achievement"


class NotificationBase(BaseModel):
    """Base notification fields."""

    type: str = Field(..., pattern=r"^(invite|mention|system|combat|level_up|achievement)$")
    title: str = Field(..., max_length=200)
    body: str | None = Field(None, max_length=1000)
    data: dict | None = None


class NotificationCreate(NotificationBase):
    """Notification creation request."""

    recipient_id: UUID


class NotificationResponse(BaseResponseModel):
    """Notification response."""

    id: UUID
    recipient_profile_id: UUID
    type: str
    title: str
    body: str | None
    data: dict
    read_at: datetime | None
    created_at: datetime


class NotificationListResponse(BaseResponseModel):
    """Notification list with unread count."""

    notifications: list[NotificationResponse]
    unread_count: int


class MarkReadRequest(BaseModel):
    """Mark notification as read request."""

    notification_ids: list[UUID] | None = None
