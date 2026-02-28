"""Profile service for user profiles and notifications."""

from typing import Any

from supabase import Client

from app.core.database import get_supabase_client
from app.core.exceptions import NotFoundError
from app.models.profile import NotificationCreate, ProfileUpdate


class ProfileService:
    """Service for profile and notification operations."""

    def __init__(self, client: Client | None = None) -> None:
        self.client = client or get_supabase_client()

    async def get_profile(self, user_id: str) -> dict[str, Any]:
        """Get a user's profile."""
        response = (
            self.client.table("profiles")
            .select("*")
            .eq("id", user_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Profile not found")

        return response.data

    async def update_profile(
        self, user_id: str, data: ProfileUpdate
    ) -> dict[str, Any]:
        """Update a user's profile."""
        update_data = {}

        if data.display_name is not None:
            update_data["display_name"] = data.display_name
        if data.username is not None:
            update_data["username"] = data.username
        if data.bio is not None:
            update_data["bio"] = data.bio
        if data.avatar_url is not None:
            update_data["avatar_url"] = data.avatar_url
        if data.preferences is not None:
            update_data["preferences"] = data.preferences

        if not update_data:
            return await self.get_profile(user_id)

        response = (
            self.client.table("profiles")
            .update(update_data)
            .eq("id", user_id)
            .execute()
        )

        if not response.data:
            raise NotFoundError("Profile not found")

        return response.data[0]

    async def list_notifications(
        self, user_id: str, unread_only: bool = False, limit: int = 50
    ) -> dict[str, Any]:
        """List notifications for a user."""
        query = (
            self.client.table("profile_notifications")
            .select("*")
            .eq("recipient_profile_id", user_id)
            .order("created_at", desc=True)
            .limit(limit)
        )

        if unread_only:
            query = query.is_("read_at", "null")

        response = query.execute()

        # Get unread count
        count_response = (
            self.client.table("profile_notifications")
            .select("id", count="exact")
            .eq("recipient_profile_id", user_id)
            .is_("read_at", "null")
            .execute()
        )

        unread_count = count_response.count or 0

        return {
            "notifications": response.data or [],
            "unread_count": unread_count,
        }

    async def mark_notification_read(
        self, user_id: str, notification_id: str
    ) -> dict[str, Any]:
        """Mark a notification as read."""
        from datetime import datetime, timezone

        response = (
            self.client.table("profile_notifications")
            .update({"read_at": datetime.now(timezone.utc).isoformat()})
            .eq("id", notification_id)
            .eq("recipient_profile_id", user_id)
            .execute()
        )

        if not response.data:
            raise NotFoundError("Notification not found")

        return response.data[0]

    async def mark_all_read(self, user_id: str) -> int:
        """Mark all notifications as read for a user."""
        from datetime import datetime, timezone

        response = (
            self.client.table("profile_notifications")
            .update({"read_at": datetime.now(timezone.utc).isoformat()})
            .eq("recipient_profile_id", user_id)
            .is_("read_at", "null")
            .execute()
        )

        return len(response.data or [])

    async def create_notification(
        self, data: NotificationCreate
    ) -> dict[str, Any]:
        """Create a new notification (internal use)."""
        notification_data = {
            "recipient_profile_id": str(data.recipient_id),
            "type": data.type,
            "title": data.title,
            "body": data.body,
            "data": data.data or {},
        }

        response = (
            self.client.table("profile_notifications")
            .insert(notification_data)
            .execute()
        )

        if not response.data:
            raise Exception("Failed to create notification")

        return response.data[0]

    async def delete_notification(
        self, user_id: str, notification_id: str
    ) -> None:
        """Delete a notification."""
        self.client.table("profile_notifications").delete().eq(
            "id", notification_id
        ).eq("recipient_profile_id", user_id).execute()

    async def get_unread_count(self, user_id: str) -> int:
        """Get the count of unread notifications."""
        response = (
            self.client.table("profile_notifications")
            .select("id", count="exact")
            .eq("recipient_profile_id", user_id)
            .is_("read_at", "null")
            .execute()
        )

        return response.count or 0


# Service instance
_profile_service: ProfileService | None = None


def get_profile_service() -> ProfileService:
    """Get profile service instance."""
    global _profile_service
    if _profile_service is None:
        _profile_service = ProfileService()
    return _profile_service
