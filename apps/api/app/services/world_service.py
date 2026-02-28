"""World service for browsing public template worlds."""

from typing import Any

from supabase import Client

from app.core.database import get_supabase_client
from app.core.exceptions import NotFoundError
from app.models.world import WorldListParams


class WorldService:
    """Service for world browsing operations."""

    def __init__(self, client: Client | None = None) -> None:
        self.client = client or get_supabase_client()

    async def list_worlds(
        self, params: WorldListParams
    ) -> list[dict[str, Any]]:
        """List public template worlds with filtering and sorting."""
        query = (
            self.client.table("worlds")
            .select(
                """
                id,
                name,
                description,
                theme,
                cover_image_url,
                is_public,
                created_by,
                created_at,
                updated_at
            """
            )
            .eq("is_public", True)
        )

        # Search filter
        if params.search:
            search_term = f"%{params.search}%"
            query = query.or_(
                f"name.ilike.{search_term},description.ilike.{search_term}"
            )

        # Theme filter
        if params.theme:
            query = query.eq("theme", params.theme)

        # Sorting
        if params.sort == "new":
            query = query.order("created_at", desc=True)
        elif params.sort == "name":
            query = query.order("name", desc=False)
        else:  # popular - default
            query = query.order("created_at", desc=True)

        # Pagination
        query = query.range(params.offset, params.offset + params.limit - 1)

        response = query.execute()

        if not response.data:
            return []

        # Transform data to include metrics
        worlds = []
        for world in response.data:
            metrics = await self._get_world_metrics(world["id"])

            worlds.append(
                {
                    **world,
                    "image": world.get("cover_image_url"),  # Alias for frontend
                    "creator": None,  # No profile join available
                    "metrics": metrics,
                    "is_featured": False,  # No featured flag in DB
                }
            )

        return worlds

    async def _get_world_metrics(self, world_id: str) -> dict[str, int]:
        """Get play/like/clone counts for a world."""
        try:
            # Count campaigns using this world
            campaigns_response = (
                self.client.table("campaigns")
                .select("id", count="exact")
                .eq("world_id", world_id)
                .execute()
            )
            plays = campaigns_response.count or 0
        except Exception:
            plays = 0

        return {
            "plays": plays,
            "likes": 0,
            "clones": 0,
        }

    async def get_world(self, world_id: str) -> dict[str, Any]:
        """Get a single world by ID with full details."""
        response = (
            self.client.table("worlds")
            .select("*")
            .eq("id", world_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("World not found")

        world = response.data
        metrics = await self._get_world_metrics(world_id)

        return {
            **world,
            "image": world.get("cover_image_url"),
            "creator": None,
            "metrics": metrics,
        }

    async def get_world_content(self, world_id: str) -> dict[str, Any]:
        """Get world content: characters, quests, areas, lore."""
        # Verify world exists
        world_check = (
            self.client.table("worlds")
            .select("id")
            .eq("id", world_id)
            .single()
            .execute()
        )

        if not world_check.data:
            raise NotFoundError("World not found")

        # Fetch all content
        characters = []
        quests = []
        areas = []
        lore = []

        try:
            char_response = (
                self.client.table("world_characters")
                .select("id, name, race, class, level, brief_description, image")
                .eq("world_id", world_id)
                .execute()
            )
            characters = char_response.data or []
        except Exception:
            pass

        try:
            quest_response = (
                self.client.table("world_quests")
                .select("id, name, description, type, is_main")
                .eq("world_id", world_id)
                .execute()
            )
            quests = quest_response.data or []
        except Exception:
            pass

        try:
            area_response = (
                self.client.table("world_areas")
                .select("id, name, description, type, image")
                .eq("world_id", world_id)
                .execute()
            )
            areas = area_response.data or []
        except Exception:
            pass

        try:
            lore_response = (
                self.client.table("world_lore")
                .select("id, name, content, category")
                .eq("world_id", world_id)
                .execute()
            )
            lore = lore_response.data or []
        except Exception:
            pass

        return {
            "characters": characters,
            "quests": quests,
            "areas": areas,
            "lore": lore,
        }

    async def get_themes(self) -> list[str]:
        """Get list of available world themes."""
        try:
            response = (
                self.client.table("worlds")
                .select("theme")
                .eq("is_public", True)
                .not_.is_("theme", "null")
                .execute()
            )
            themes = list(
                set(item["theme"] for item in (response.data or []) if item.get("theme"))
            )
            return sorted(themes)
        except Exception:
            return []


# Service instance
_world_service: WorldService | None = None


def get_world_service() -> WorldService:
    """Get world service instance."""
    global _world_service
    if _world_service is None:
        _world_service = WorldService()
    return _world_service
