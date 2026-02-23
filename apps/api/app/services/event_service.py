"""Event service for game event operations."""

from datetime import datetime
from typing import Any
from uuid import UUID

from supabase import Client

from app.core.database import get_supabase_client
from app.core.exceptions import NotFoundError
from app.models.event import EventCreate


class EventService:
    """Service for event operations."""

    def __init__(self, client: Client | None = None) -> None:
        self.client = client or get_supabase_client()

    async def list_events(
        self,
        campaign_id: str,
        limit: int = 50,
        before: datetime | None = None,
        event_type: str | None = None,
    ) -> list[dict[str, Any]]:
        """List events for a campaign with pagination."""
        query = (
            self.client.table("events")
            .select("*")
            .eq("campaign_id", campaign_id)
            .order("created_at", desc=True)
            .limit(limit)
        )

        if before:
            query = query.lt("created_at", before.isoformat())

        if event_type:
            query = query.eq("type", event_type)

        response = query.execute()
        return response.data or []

    async def get_event(self, event_id: str) -> dict[str, Any]:
        """Get a single event by ID."""
        response = (
            self.client.table("events")
            .select("*")
            .eq("id", event_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Event not found")

        return response.data

    async def create_event(
        self,
        campaign_id: str,
        user_id: str | None,
        data: EventCreate,
    ) -> dict[str, Any]:
        """Create a new event."""
        event_data = {
            "campaign_id": str(campaign_id),
            "type": data.type.value,
            "content": data.content,
            "metadata": data.metadata,
        }

        if user_id:
            event_data["created_by"] = user_id

        response = self.client.table("events").insert(event_data).execute()

        if not response.data:
            raise Exception("Failed to create event")

        return response.data[0]

    async def create_gm_event(
        self,
        campaign_id: str,
        content: str,
        metadata: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        """Create a GM response event."""
        event_data = {
            "campaign_id": str(campaign_id),
            "type": "gm_response",
            "content": content,
            "metadata": metadata or {},
        }

        response = self.client.table("events").insert(event_data).execute()

        if not response.data:
            raise Exception("Failed to create GM event")

        return response.data[0]

    async def get_recent_events(
        self,
        campaign_id: str,
        limit: int = 10,
    ) -> list[dict[str, Any]]:
        """Get recent events for context (used by GM service)."""
        response = (
            self.client.table("events")
            .select("*")
            .eq("campaign_id", campaign_id)
            .order("created_at", desc=True)
            .limit(limit)
            .execute()
        )

        # Return in chronological order (oldest first)
        events = response.data or []
        return list(reversed(events))

    async def delete_event(self, event_id: str, user_id: str) -> None:
        """Delete an event (only if user created it)."""
        # Check ownership
        event = await self.get_event(event_id)

        if event.get("created_by") != user_id:
            raise NotFoundError("Event not found or not owned by user")

        self.client.table("events").delete().eq("id", event_id).execute()


# Service instance
_event_service: EventService | None = None


def get_event_service() -> EventService:
    """Get event service instance."""
    global _event_service
    if _event_service is None:
        _event_service = EventService()
    return _event_service
