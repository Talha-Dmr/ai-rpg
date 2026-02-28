"""Character service for business logic."""

from typing import Any

from supabase import Client

from app.core.config import get_settings
from app.core.database import get_supabase_client
from app.core.exceptions import ForbiddenError, NotFoundError
from app.models.character import CharacterCreate, CharacterUpdate

settings = get_settings()

# Dev user ID that bypasses membership checks
DEV_USER_ID = "00000000-0000-0000-0000-000000000001"


class CharacterService:
    """Service for character operations."""

    def __init__(self, client: Client | None = None) -> None:
        self.client = client or get_supabase_client()

    def _is_dev_user(self, user_id: str) -> bool:
        """Check if user is a dev user (bypasses membership checks)."""
        return settings.debug and user_id == DEV_USER_ID

    async def list_characters(
        self, campaign_id: str, user_id: str
    ) -> list[dict[str, Any]]:
        """List all characters in a campaign."""
        # Verify campaign access (skip for dev users)
        campaign = self.client.table("campaigns").select(
            "workspace_id"
        ).eq("id", campaign_id).single().execute()

        if not campaign.data:
            raise NotFoundError("Campaign not found")

        # Skip membership check for dev users
        if not self._is_dev_user(user_id):
            member = self.client.table("workspace_members").select("role").eq(
                "workspace_id", campaign.data["workspace_id"]
            ).eq("user_id", user_id).execute()

            if not member.data:
                raise ForbiddenError("You don't have access to this campaign")

        response = self.client.table("characters").select("*").eq(
            "campaign_id", campaign_id
        ).order("created_at").execute()

        return response.data or []

    async def get_character(
        self, character_id: str, user_id: str
    ) -> dict[str, Any]:
        """Get a character by ID."""
        response = self.client.table("characters").select("*").eq(
            "id", character_id
        ).single().execute()

        if not response.data:
            raise NotFoundError("Character not found")

        character = response.data

        # Check access via campaign
        campaign = self.client.table("campaigns").select(
            "workspace_id"
        ).eq("id", character["campaign_id"]).single().execute()

        if campaign.data and not self._is_dev_user(user_id):
            member = self.client.table("workspace_members").select("role").eq(
                "workspace_id", campaign.data["workspace_id"]
            ).eq("user_id", user_id).execute()

            if not member.data and not character.get("is_public"):
                raise ForbiddenError("You don't have access to this character")

        return character

    async def create_character(
        self, user_id: str, data: CharacterCreate
    ) -> dict[str, Any]:
        """Create a new character."""
        # Verify campaign access
        campaign = self.client.table("campaigns").select(
            "workspace_id"
        ).eq("id", str(data.campaign_id)).single().execute()

        if not campaign.data:
            raise NotFoundError("Campaign not found")

        # Skip membership check for dev users
        if not self._is_dev_user(user_id):
            member = self.client.table("workspace_members").select("role").eq(
                "workspace_id", campaign.data["workspace_id"]
            ).eq("user_id", user_id).execute()

            if not member.data:
                raise ForbiddenError("You don't have access to this campaign")

        character_data = {
            "campaign_id": str(data.campaign_id),
            "user_id": user_id,
            "name": data.name,
            "race": data.race,
            "class": data.class_,
            "level": data.level,
            "stats": data.stats.model_dump() if data.stats else {},
            "hp": data.hp,
            "max_hp": data.max_hp,
            "ac": data.ac,
            "backstory": data.backstory,
            "avatar_url": data.avatar_url,
            "is_public": data.is_public,
            # Roleplay fields
            "pronouns": data.pronouns,
            "aliases": data.aliases,
            "brief_description": data.brief_description,
            "appearance": data.appearance,
            "personality": data.personality,
            "mannerisms": data.mannerisms,
            # Game mechanics
            "xp": data.xp,
            "hit_dice_available": data.hit_dice_available or data.level,
            "alignment": data.alignment,
        }

        response = self.client.table("characters").insert(character_data).execute()

        if not response.data:
            raise Exception("Failed to create character")

        return response.data[0]

    async def update_character(
        self, character_id: str, user_id: str, data: CharacterUpdate
    ) -> dict[str, Any]:
        """Update a character."""
        # Get character and check ownership
        character = self.client.table("characters").select("*").eq(
            "id", character_id
        ).single().execute()

        if not character.data:
            raise NotFoundError("Character not found")

        if character.data["user_id"] != user_id:
            raise ForbiddenError("You can only update your own characters")

        update_data = {}
        if data.name is not None:
            update_data["name"] = data.name
        if data.race is not None:
            update_data["race"] = data.race
        if data.class_ is not None:
            update_data["class"] = data.class_
        if data.level is not None:
            update_data["level"] = data.level
        if data.stats is not None:
            update_data["stats"] = data.stats.model_dump()
        if data.hp is not None:
            update_data["hp"] = data.hp
        if data.max_hp is not None:
            update_data["max_hp"] = data.max_hp
        if data.ac is not None:
            update_data["ac"] = data.ac
        if data.backstory is not None:
            update_data["backstory"] = data.backstory
        if data.avatar_url is not None:
            update_data["avatar_url"] = data.avatar_url
        if data.is_public is not None:
            update_data["is_public"] = data.is_public
        # Roleplay fields
        if data.pronouns is not None:
            update_data["pronouns"] = data.pronouns
        if data.aliases is not None:
            update_data["aliases"] = data.aliases
        if data.brief_description is not None:
            update_data["brief_description"] = data.brief_description
        if data.appearance is not None:
            update_data["appearance"] = data.appearance
        if data.personality is not None:
            update_data["personality"] = data.personality
        if data.mannerisms is not None:
            update_data["mannerisms"] = data.mannerisms
        # Game mechanics
        if data.xp is not None:
            update_data["xp"] = data.xp
        if data.hit_dice_available is not None:
            update_data["hit_dice_available"] = data.hit_dice_available
        if data.alignment is not None:
            update_data["alignment"] = data.alignment

        if not update_data:
            return character.data

        response = self.client.table("characters").update(update_data).eq(
            "id", character_id
        ).execute()

        if not response.data:
            raise NotFoundError("Character not found")

        return response.data[0]

    async def delete_character(self, character_id: str, user_id: str) -> None:
        """Delete a character."""
        # Get character and check ownership
        character = self.client.table("characters").select("user_id").eq(
            "id", character_id
        ).single().execute()

        if not character.data:
            raise NotFoundError("Character not found")

        if character.data["user_id"] != user_id:
            raise ForbiddenError("You can only delete your own characters")

        self.client.table("characters").delete().eq("id", character_id).execute()


# Service instance
_character_service: CharacterService | None = None


def get_character_service() -> CharacterService:
    """Get character service instance."""
    global _character_service
    if _character_service is None:
        _character_service = CharacterService()
    return _character_service
