"""Workshop service for template content operations."""

import re
from typing import Any
from uuid import UUID

from supabase import Client

from app.core.config import get_settings
from app.core.database import get_supabase_client
from app.core.exceptions import ForbiddenError, NotFoundError
from app.models.workshop import (
    BaseCharacterCreate,
    BaseClassCreate,
    BaseFactionCreate,
    BaseFeatCreate,
    BaseItemCreate,
    BaseMonsterCreate,
    BaseRaceCreate,
    BaseSpellCreate,
    TemplateAreaCreate,
    TemplateAreaUpdate,
    TemplateCharacterCreate,
    TemplateCharacterUpdate,
    TemplateClassCreate,
    TemplateClassUpdate,
    TemplateFactionCreate,
    TemplateFactionUpdate,
    TemplateFeatCreate,
    TemplateFeatUpdate,
    TemplateItemCreate,
    TemplateItemUpdate,
    TemplateMonsterCreate,
    TemplateMonsterUpdate,
    TemplatePageCreate,
    TemplatePageUpdate,
    TemplateQuestCreate,
    TemplateQuestUpdate,
    TemplateRaceCreate,
    TemplateRaceUpdate,
    TemplateSpellCreate,
    TemplateSpellUpdate,
    TemplateWorldCreate,
    TemplateWorldUpdate,
)

settings = get_settings()

# Dev user ID that bypasses ownership checks
DEV_USER_ID = "00000000-0000-0000-0000-000000000001"


def generate_slug(name: str) -> str:
    """Generate a URL-safe slug from a name."""
    slug = name.lower().strip()
    slug = re.sub(r"[^a-z0-9\s-]", "", slug)
    slug = re.sub(r"[\s_]+", "-", slug)
    slug = re.sub(r"-+", "-", slug)
    return slug[:100]


class WorkshopService:
    """Service for workshop/template operations."""

    def __init__(self, client: Client | None = None) -> None:
        self.client = client or get_supabase_client()

    def _is_dev_user(self, user_id: str) -> bool:
        """Check if user is a dev user (bypasses ownership checks)."""
        return settings.debug and user_id == DEV_USER_ID

    def _check_world_ownership(self, world_id: str, user_id: str) -> dict[str, Any]:
        """Check if user owns a world and return it."""
        response = (
            self.client.table("template_worlds")
            .select("*")
            .eq("id", world_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("World not found")

        world = response.data
        if world["profile_id"] != user_id and not self._is_dev_user(user_id):
            raise ForbiddenError("You don't have access to this world")

        return world

    # ========================================================================
    # Template Worlds
    # ========================================================================

    async def list_user_worlds(self, user_id: str) -> list[dict[str, Any]]:
        """List all worlds owned by the user."""
        response = (
            self.client.table("template_worlds")
            .select("*")
            .eq("profile_id", user_id)
            .order("updated_at", desc=True)
            .execute()
        )
        return response.data or []

    async def list_public_worlds(
        self, limit: int = 20, offset: int = 0
    ) -> list[dict[str, Any]]:
        """List public worlds for discovery."""
        response = (
            self.client.table("template_worlds")
            .select("*")
            .eq("is_public", True)
            .order("updated_at", desc=True)
            .range(offset, offset + limit - 1)
            .execute()
        )
        return response.data or []

    async def get_world(self, world_id: str, user_id: str) -> dict[str, Any]:
        """Get a world by ID."""
        response = (
            self.client.table("template_worlds")
            .select("*")
            .eq("id", world_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("World not found")

        world = response.data
        if not world["is_public"] and world["profile_id"] != user_id:
            if not self._is_dev_user(user_id):
                raise ForbiddenError("You don't have access to this world")

        return world

    async def create_world(
        self, user_id: str, data: TemplateWorldCreate
    ) -> dict[str, Any]:
        """Create a new template world."""
        slug = data.slug or generate_slug(data.name)

        world_data = {
            "profile_id": user_id,
            "name": data.name,
            "slug": slug,
            "description": data.description,
            "theme": data.theme,
            "image": data.image,
            "cover_image": data.cover_image,
            "authors_note": data.authors_note,
            "currencies": data.currencies,
            "is_public": data.is_public,
        }

        response = self.client.table("template_worlds").insert(world_data).execute()

        if not response.data:
            raise Exception("Failed to create world")

        return response.data[0]

    async def update_world(
        self, world_id: str, user_id: str, data: TemplateWorldUpdate
    ) -> dict[str, Any]:
        """Update a template world."""
        self._check_world_ownership(world_id, user_id)

        update_data = {}
        if data.name is not None:
            update_data["name"] = data.name
        if data.slug is not None:
            update_data["slug"] = data.slug
        if data.description is not None:
            update_data["description"] = data.description
        if data.theme is not None:
            update_data["theme"] = data.theme
        if data.image is not None:
            update_data["image"] = data.image
        if data.cover_image is not None:
            update_data["cover_image"] = data.cover_image
        if data.authors_note is not None:
            update_data["authors_note"] = data.authors_note
        if data.currencies is not None:
            update_data["currencies"] = data.currencies
        if data.is_public is not None:
            update_data["is_public"] = data.is_public

        if not update_data:
            return await self.get_world(world_id, user_id)

        response = (
            self.client.table("template_worlds")
            .update(update_data)
            .eq("id", world_id)
            .execute()
        )

        if not response.data:
            raise NotFoundError("World not found")

        return response.data[0]

    async def delete_world(self, world_id: str, user_id: str) -> None:
        """Delete a template world and all its content."""
        self._check_world_ownership(world_id, user_id)
        self.client.table("template_worlds").delete().eq("id", world_id).execute()

    # ========================================================================
    # Template Characters
    # ========================================================================

    async def list_world_characters(
        self, world_id: str, user_id: str
    ) -> list[dict[str, Any]]:
        """List all characters in a world."""
        self._check_world_ownership(world_id, user_id)

        response = (
            self.client.table("template_characters")
            .select("*")
            .eq("template_world_id", world_id)
            .order("name")
            .execute()
        )
        return response.data or []

    async def get_character(
        self, character_id: str, user_id: str
    ) -> dict[str, Any]:
        """Get a template character by ID."""
        response = (
            self.client.table("template_characters")
            .select("*, template_worlds!inner(profile_id, is_public)")
            .eq("id", character_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Character not found")

        char = response.data
        world = char.get("template_worlds", {})

        if not world.get("is_public") and world.get("profile_id") != user_id:
            if not self._is_dev_user(user_id):
                raise ForbiddenError("You don't have access to this character")

        return char

    async def create_character(
        self, world_id: str, user_id: str, data: TemplateCharacterCreate
    ) -> dict[str, Any]:
        """Create a new template character."""
        self._check_world_ownership(world_id, user_id)

        slug = data.slug or generate_slug(data.name)

        char_data = {
            "template_world_id": world_id,
            "name": data.name,
            "slug": slug,
            "image": data.image,
            "description": data.description,
            "race": data.race,
            "class": data.class_,
            "level": data.level,
            "stats": data.stats.model_dump() if data.stats else {},
            "hp": data.hp,
            "max_hp": data.max_hp,
            "ac": data.ac,
            "speed": data.speed,
            "initiative": data.initiative,
            "proficiency_bonus": data.proficiency_bonus,
            "skills": data.skills,
            "saves": data.saves,
            "backstory": data.backstory,
            "pronouns": data.pronouns,
            "aliases": data.aliases,
            "brief_description": data.brief_description,
            "appearance": data.appearance,
            "personality": data.personality,
            "mannerisms": data.mannerisms,
            "alignment": data.alignment,
            "is_public": data.is_public,
        }

        response = (
            self.client.table("template_characters").insert(char_data).execute()
        )

        if not response.data:
            raise Exception("Failed to create character")

        return response.data[0]

    async def update_character(
        self, character_id: str, user_id: str, data: TemplateCharacterUpdate
    ) -> dict[str, Any]:
        """Update a template character."""
        # Get character and verify world ownership
        response = (
            self.client.table("template_characters")
            .select("template_world_id")
            .eq("id", character_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Character not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)

        update_data = {}
        if data.name is not None:
            update_data["name"] = data.name
        if data.slug is not None:
            update_data["slug"] = data.slug
        if data.image is not None:
            update_data["image"] = data.image
        if data.description is not None:
            update_data["description"] = data.description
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
        if data.speed is not None:
            update_data["speed"] = data.speed
        if data.initiative is not None:
            update_data["initiative"] = data.initiative
        if data.proficiency_bonus is not None:
            update_data["proficiency_bonus"] = data.proficiency_bonus
        if data.skills is not None:
            update_data["skills"] = data.skills
        if data.saves is not None:
            update_data["saves"] = data.saves
        if data.backstory is not None:
            update_data["backstory"] = data.backstory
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
        if data.alignment is not None:
            update_data["alignment"] = data.alignment
        if data.is_public is not None:
            update_data["is_public"] = data.is_public

        if not update_data:
            return await self.get_character(character_id, user_id)

        response = (
            self.client.table("template_characters")
            .update(update_data)
            .eq("id", character_id)
            .execute()
        )

        if not response.data:
            raise NotFoundError("Character not found")

        return response.data[0]

    async def delete_character(self, character_id: str, user_id: str) -> None:
        """Delete a template character."""
        response = (
            self.client.table("template_characters")
            .select("template_world_id")
            .eq("id", character_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Character not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)
        self.client.table("template_characters").delete().eq(
            "id", character_id
        ).execute()

    # ========================================================================
    # Template Areas
    # ========================================================================

    async def list_world_areas(self, world_id: str, user_id: str) -> list[dict[str, Any]]:
        """List all areas in a world."""
        self._check_world_ownership(world_id, user_id)

        response = (
            self.client.table("template_areas")
            .select("*")
            .eq("template_world_id", world_id)
            .order("name")
            .execute()
        )
        return response.data or []

    async def get_area(self, area_id: str, user_id: str) -> dict[str, Any]:
        """Get a template area by ID."""
        response = (
            self.client.table("template_areas")
            .select("*, template_worlds!inner(profile_id, is_public)")
            .eq("id", area_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Area not found")

        area = response.data
        world = area.get("template_worlds", {})

        if not world.get("is_public") and world.get("profile_id") != user_id:
            if not self._is_dev_user(user_id):
                raise ForbiddenError("You don't have access to this area")

        return area

    async def create_area(
        self, world_id: str, user_id: str, data: TemplateAreaCreate
    ) -> dict[str, Any]:
        """Create a new template area."""
        self._check_world_ownership(world_id, user_id)

        area_data = {
            "template_world_id": world_id,
            "name": data.name,
            "description": data.description,
            "type": data.type,
            "image": data.image,
            "map_x": data.map_x,
            "map_y": data.map_y,
            "parent_area_id": str(data.parent_area_id) if data.parent_area_id else None,
        }

        response = self.client.table("template_areas").insert(area_data).execute()

        if not response.data:
            raise Exception("Failed to create area")

        return response.data[0]

    async def update_area(
        self, area_id: str, user_id: str, data: TemplateAreaUpdate
    ) -> dict[str, Any]:
        """Update a template area."""
        response = (
            self.client.table("template_areas")
            .select("template_world_id")
            .eq("id", area_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Area not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)

        update_data = {}
        if data.name is not None:
            update_data["name"] = data.name
        if data.description is not None:
            update_data["description"] = data.description
        if data.type is not None:
            update_data["type"] = data.type
        if data.image is not None:
            update_data["image"] = data.image
        if data.map_x is not None:
            update_data["map_x"] = data.map_x
        if data.map_y is not None:
            update_data["map_y"] = data.map_y
        if data.parent_area_id is not None:
            update_data["parent_area_id"] = str(data.parent_area_id)

        if not update_data:
            return await self.get_area(area_id, user_id)

        response = (
            self.client.table("template_areas")
            .update(update_data)
            .eq("id", area_id)
            .execute()
        )

        if not response.data:
            raise NotFoundError("Area not found")

        return response.data[0]

    async def delete_area(self, area_id: str, user_id: str) -> None:
        """Delete a template area."""
        response = (
            self.client.table("template_areas")
            .select("template_world_id")
            .eq("id", area_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Area not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)
        self.client.table("template_areas").delete().eq("id", area_id).execute()

    # ========================================================================
    # Template Pages
    # ========================================================================

    async def list_world_pages(self, world_id: str, user_id: str) -> list[dict[str, Any]]:
        """List all pages in a world."""
        self._check_world_ownership(world_id, user_id)

        response = (
            self.client.table("template_pages")
            .select("*")
            .eq("template_world_id", world_id)
            .order("title")
            .execute()
        )
        return response.data or []

    async def get_page(self, page_id: str, user_id: str) -> dict[str, Any]:
        """Get a template page by ID."""
        response = (
            self.client.table("template_pages")
            .select("*, template_worlds!inner(profile_id, is_public)")
            .eq("id", page_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Page not found")

        page = response.data
        world = page.get("template_worlds", {})

        if not world.get("is_public") and world.get("profile_id") != user_id:
            if not self._is_dev_user(user_id):
                raise ForbiddenError("You don't have access to this page")

        return page

    async def create_page(
        self, world_id: str, user_id: str, data: TemplatePageCreate
    ) -> dict[str, Any]:
        """Create a new template page."""
        self._check_world_ownership(world_id, user_id)

        slug = data.slug or generate_slug(data.title)

        page_data = {
            "template_world_id": world_id,
            "title": data.title,
            "slug": slug,
            "content": data.content,
            "category": data.category,
            "is_public": data.is_public,
        }

        response = self.client.table("template_pages").insert(page_data).execute()

        if not response.data:
            raise Exception("Failed to create page")

        return response.data[0]

    async def update_page(
        self, page_id: str, user_id: str, data: TemplatePageUpdate
    ) -> dict[str, Any]:
        """Update a template page."""
        response = (
            self.client.table("template_pages")
            .select("template_world_id")
            .eq("id", page_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Page not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)

        update_data = {}
        if data.title is not None:
            update_data["title"] = data.title
        if data.slug is not None:
            update_data["slug"] = data.slug
        if data.content is not None:
            update_data["content"] = data.content
        if data.category is not None:
            update_data["category"] = data.category
        if data.is_public is not None:
            update_data["is_public"] = data.is_public

        if not update_data:
            return await self.get_page(page_id, user_id)

        response = (
            self.client.table("template_pages")
            .update(update_data)
            .eq("id", page_id)
            .execute()
        )

        if not response.data:
            raise NotFoundError("Page not found")

        return response.data[0]

    async def delete_page(self, page_id: str, user_id: str) -> None:
        """Delete a template page."""
        response = (
            self.client.table("template_pages")
            .select("template_world_id")
            .eq("id", page_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Page not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)
        self.client.table("template_pages").delete().eq("id", page_id).execute()

    # ========================================================================
    # Template Quests
    # ========================================================================

    async def list_world_quests(
        self, world_id: str, user_id: str
    ) -> list[dict[str, Any]]:
        """List all quests in a world."""
        self._check_world_ownership(world_id, user_id)

        response = (
            self.client.table("template_quests")
            .select("*")
            .eq("template_world_id", world_id)
            .order("is_main", desc=True)
            .order("min_level")
            .execute()
        )
        return response.data or []

    async def get_quest(self, quest_id: str, user_id: str) -> dict[str, Any]:
        """Get a template quest by ID."""
        response = (
            self.client.table("template_quests")
            .select("*, template_worlds!inner(profile_id, is_public)")
            .eq("id", quest_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Quest not found")

        quest = response.data
        world = quest.get("template_worlds", {})

        if not world.get("is_public") and world.get("profile_id") != user_id:
            if not self._is_dev_user(user_id):
                raise ForbiddenError("You don't have access to this quest")

        return quest

    async def create_quest(
        self, world_id: str, user_id: str, data: TemplateQuestCreate
    ) -> dict[str, Any]:
        """Create a new template quest."""
        self._check_world_ownership(world_id, user_id)

        quest_data = {
            "template_world_id": world_id,
            "title": data.title,
            "description": data.description,
            "is_main": data.is_main,
            "min_level": data.min_level,
            "max_level": data.max_level,
            "rewards": data.rewards,
            "prerequisites": [str(p) for p in data.prerequisites],
        }

        response = self.client.table("template_quests").insert(quest_data).execute()

        if not response.data:
            raise Exception("Failed to create quest")

        return response.data[0]

    async def update_quest(
        self, quest_id: str, user_id: str, data: TemplateQuestUpdate
    ) -> dict[str, Any]:
        """Update a template quest."""
        response = (
            self.client.table("template_quests")
            .select("template_world_id")
            .eq("id", quest_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Quest not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)

        update_data = {}
        if data.title is not None:
            update_data["title"] = data.title
        if data.description is not None:
            update_data["description"] = data.description
        if data.is_main is not None:
            update_data["is_main"] = data.is_main
        if data.min_level is not None:
            update_data["min_level"] = data.min_level
        if data.max_level is not None:
            update_data["max_level"] = data.max_level
        if data.rewards is not None:
            update_data["rewards"] = data.rewards
        if data.prerequisites is not None:
            update_data["prerequisites"] = [str(p) for p in data.prerequisites]

        if not update_data:
            return await self.get_quest(quest_id, user_id)

        response = (
            self.client.table("template_quests")
            .update(update_data)
            .eq("id", quest_id)
            .execute()
        )

        if not response.data:
            raise NotFoundError("Quest not found")

        return response.data[0]

    async def delete_quest(self, quest_id: str, user_id: str) -> None:
        """Delete a template quest."""
        response = (
            self.client.table("template_quests")
            .select("template_world_id")
            .eq("id", quest_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Quest not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)
        self.client.table("template_quests").delete().eq("id", quest_id).execute()

    # ========================================================================
    # Template Races
    # ========================================================================

    async def list_world_races(
        self, world_id: str, user_id: str
    ) -> list[dict[str, Any]]:
        """List all races in a world."""
        self._check_world_ownership(world_id, user_id)

        response = (
            self.client.table("template_races")
            .select("*")
            .eq("template_world_id", world_id)
            .order("name")
            .execute()
        )
        return response.data or []

    async def get_race(self, race_id: str, user_id: str) -> dict[str, Any]:
        """Get a template race by ID."""
        response = (
            self.client.table("template_races")
            .select("*, template_worlds!inner(profile_id, is_public)")
            .eq("id", race_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Race not found")

        race = response.data
        world = race.get("template_worlds", {})

        if not world.get("is_public") and world.get("profile_id") != user_id:
            if not self._is_dev_user(user_id):
                raise ForbiddenError("You don't have access to this race")

        return race

    async def create_race(
        self, world_id: str, user_id: str, data: TemplateRaceCreate
    ) -> dict[str, Any]:
        """Create a new template race."""
        self._check_world_ownership(world_id, user_id)

        slug = data.slug or generate_slug(data.name)

        race_data = {
            "template_world_id": world_id,
            "name": data.name,
            "slug": slug,
            "description": data.description,
            "image": data.image,
            "bonuses": data.bonuses,
            "traits": data.traits,
            "languages": data.languages,
            "speed": data.speed,
            "size": data.size,
            "is_public": data.is_public,
        }

        response = self.client.table("template_races").insert(race_data).execute()

        if not response.data:
            raise Exception("Failed to create race")

        return response.data[0]

    async def update_race(
        self, race_id: str, user_id: str, data: TemplateRaceUpdate
    ) -> dict[str, Any]:
        """Update a template race."""
        response = (
            self.client.table("template_races")
            .select("template_world_id")
            .eq("id", race_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Race not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)

        update_data = {}
        if data.name is not None:
            update_data["name"] = data.name
        if data.slug is not None:
            update_data["slug"] = data.slug
        if data.description is not None:
            update_data["description"] = data.description
        if data.image is not None:
            update_data["image"] = data.image
        if data.bonuses is not None:
            update_data["bonuses"] = data.bonuses
        if data.traits is not None:
            update_data["traits"] = data.traits
        if data.languages is not None:
            update_data["languages"] = data.languages
        if data.speed is not None:
            update_data["speed"] = data.speed
        if data.size is not None:
            update_data["size"] = data.size
        if data.is_public is not None:
            update_data["is_public"] = data.is_public

        if not update_data:
            return await self.get_race(race_id, user_id)

        response = (
            self.client.table("template_races")
            .update(update_data)
            .eq("id", race_id)
            .execute()
        )

        if not response.data:
            raise NotFoundError("Race not found")

        return response.data[0]

    async def delete_race(self, race_id: str, user_id: str) -> None:
        """Delete a template race."""
        response = (
            self.client.table("template_races")
            .select("template_world_id")
            .eq("id", race_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Race not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)
        self.client.table("template_races").delete().eq("id", race_id).execute()

    # ========================================================================
    # Template Classes
    # ========================================================================

    async def list_world_classes(
        self, world_id: str, user_id: str
    ) -> list[dict[str, Any]]:
        """List all classes in a world."""
        self._check_world_ownership(world_id, user_id)

        response = (
            self.client.table("template_classes")
            .select("*")
            .eq("template_world_id", world_id)
            .order("name")
            .execute()
        )
        return response.data or []

    async def get_class(self, class_id: str, user_id: str) -> dict[str, Any]:
        """Get a template class by ID."""
        response = (
            self.client.table("template_classes")
            .select("*, template_worlds!inner(profile_id, is_public)")
            .eq("id", class_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Class not found")

        cls = response.data
        world = cls.get("template_worlds", {})

        if not world.get("is_public") and world.get("profile_id") != user_id:
            if not self._is_dev_user(user_id):
                raise ForbiddenError("You don't have access to this class")

        return cls

    async def create_class(
        self, world_id: str, user_id: str, data: TemplateClassCreate
    ) -> dict[str, Any]:
        """Create a new template class."""
        self._check_world_ownership(world_id, user_id)

        slug = data.slug or generate_slug(data.name)

        class_data = {
            "template_world_id": world_id,
            "name": data.name,
            "slug": slug,
            "description": data.description,
            "image": data.image,
            "hit_die": data.hit_die,
            "primary_ability": data.primary_ability,
            "saving_throws": data.saving_throws,
            "armor_proficiencies": data.armor_proficiencies,
            "weapon_proficiencies": data.weapon_proficiencies,
            "skill_choices": data.skill_choices,
            "available_skills": data.available_skills,
            "starting_equipment": data.starting_equipment,
            "is_public": data.is_public,
        }

        response = self.client.table("template_classes").insert(class_data).execute()

        if not response.data:
            raise Exception("Failed to create class")

        return response.data[0]

    async def update_class(
        self, class_id: str, user_id: str, data: TemplateClassUpdate
    ) -> dict[str, Any]:
        """Update a template class."""
        response = (
            self.client.table("template_classes")
            .select("template_world_id")
            .eq("id", class_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Class not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)

        update_data = {}
        if data.name is not None:
            update_data["name"] = data.name
        if data.slug is not None:
            update_data["slug"] = data.slug
        if data.description is not None:
            update_data["description"] = data.description
        if data.image is not None:
            update_data["image"] = data.image
        if data.hit_die is not None:
            update_data["hit_die"] = data.hit_die
        if data.primary_ability is not None:
            update_data["primary_ability"] = data.primary_ability
        if data.saving_throws is not None:
            update_data["saving_throws"] = data.saving_throws
        if data.armor_proficiencies is not None:
            update_data["armor_proficiencies"] = data.armor_proficiencies
        if data.weapon_proficiencies is not None:
            update_data["weapon_proficiencies"] = data.weapon_proficiencies
        if data.skill_choices is not None:
            update_data["skill_choices"] = data.skill_choices
        if data.available_skills is not None:
            update_data["available_skills"] = data.available_skills
        if data.starting_equipment is not None:
            update_data["starting_equipment"] = data.starting_equipment
        if data.is_public is not None:
            update_data["is_public"] = data.is_public

        if not update_data:
            return await self.get_class(class_id, user_id)

        response = (
            self.client.table("template_classes")
            .update(update_data)
            .eq("id", class_id)
            .execute()
        )

        if not response.data:
            raise NotFoundError("Class not found")

        return response.data[0]

    async def delete_class(self, class_id: str, user_id: str) -> None:
        """Delete a template class."""
        response = (
            self.client.table("template_classes")
            .select("template_world_id")
            .eq("id", class_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Class not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)
        self.client.table("template_classes").delete().eq("id", class_id).execute()

    # ========================================================================
    # Template Factions
    # ========================================================================

    async def list_world_factions(
        self, world_id: str, user_id: str
    ) -> list[dict[str, Any]]:
        """List all factions in a world."""
        self._check_world_ownership(world_id, user_id)

        response = (
            self.client.table("template_factions")
            .select("*")
            .eq("template_world_id", world_id)
            .order("name")
            .execute()
        )
        return response.data or []

    async def get_faction(self, faction_id: str, user_id: str) -> dict[str, Any]:
        """Get a template faction by ID."""
        response = (
            self.client.table("template_factions")
            .select("*, template_worlds!inner(profile_id, is_public)")
            .eq("id", faction_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Faction not found")

        faction = response.data
        world = faction.get("template_worlds", {})

        if not world.get("is_public") and world.get("profile_id") != user_id:
            if not self._is_dev_user(user_id):
                raise ForbiddenError("You don't have access to this faction")

        return faction

    async def create_faction(
        self, world_id: str, user_id: str, data: TemplateFactionCreate
    ) -> dict[str, Any]:
        """Create a new template faction."""
        self._check_world_ownership(world_id, user_id)

        slug = data.slug or generate_slug(data.name)

        faction_data = {
            "template_world_id": world_id,
            "name": data.name,
            "slug": slug,
            "description": data.description,
            "image": data.image,
            "type": data.type,
            "alignment": data.alignment,
            "goals": data.goals,
            "leader": data.leader,
            "headquarters": data.headquarters,
            "is_public": data.is_public,
        }

        response = self.client.table("template_factions").insert(faction_data).execute()

        if not response.data:
            raise Exception("Failed to create faction")

        return response.data[0]

    async def update_faction(
        self, faction_id: str, user_id: str, data: TemplateFactionUpdate
    ) -> dict[str, Any]:
        """Update a template faction."""
        response = (
            self.client.table("template_factions")
            .select("template_world_id")
            .eq("id", faction_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Faction not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)

        update_data = {}
        if data.name is not None:
            update_data["name"] = data.name
        if data.slug is not None:
            update_data["slug"] = data.slug
        if data.description is not None:
            update_data["description"] = data.description
        if data.image is not None:
            update_data["image"] = data.image
        if data.type is not None:
            update_data["type"] = data.type
        if data.alignment is not None:
            update_data["alignment"] = data.alignment
        if data.goals is not None:
            update_data["goals"] = data.goals
        if data.leader is not None:
            update_data["leader"] = data.leader
        if data.headquarters is not None:
            update_data["headquarters"] = data.headquarters
        if data.is_public is not None:
            update_data["is_public"] = data.is_public

        if not update_data:
            return await self.get_faction(faction_id, user_id)

        response = (
            self.client.table("template_factions")
            .update(update_data)
            .eq("id", faction_id)
            .execute()
        )

        if not response.data:
            raise NotFoundError("Faction not found")

        return response.data[0]

    async def delete_faction(self, faction_id: str, user_id: str) -> None:
        """Delete a template faction."""
        response = (
            self.client.table("template_factions")
            .select("template_world_id")
            .eq("id", faction_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Faction not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)
        self.client.table("template_factions").delete().eq("id", faction_id).execute()

    # ========================================================================
    # Template Monsters
    # ========================================================================

    async def list_world_monsters(
        self, world_id: str, user_id: str
    ) -> list[dict[str, Any]]:
        """List all monsters in a world."""
        self._check_world_ownership(world_id, user_id)

        response = (
            self.client.table("template_monsters")
            .select("*")
            .eq("template_world_id", world_id)
            .order("name")
            .execute()
        )
        return response.data or []

    async def get_monster(self, monster_id: str, user_id: str) -> dict[str, Any]:
        """Get a template monster by ID."""
        response = (
            self.client.table("template_monsters")
            .select("*, template_worlds!inner(profile_id, is_public)")
            .eq("id", monster_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Monster not found")

        monster = response.data
        world = monster.get("template_worlds", {})

        if not world.get("is_public") and world.get("profile_id") != user_id:
            if not self._is_dev_user(user_id):
                raise ForbiddenError("You don't have access to this monster")

        return monster

    async def create_monster(
        self, world_id: str, user_id: str, data: TemplateMonsterCreate
    ) -> dict[str, Any]:
        """Create a new template monster."""
        self._check_world_ownership(world_id, user_id)

        slug = data.slug or generate_slug(data.name)

        monster_data = {
            "template_world_id": world_id,
            "name": data.name,
            "slug": slug,
            "description": data.description,
            "image": data.image,
            "size": data.size,
            "type": data.type,
            "alignment": data.alignment,
            "armor_class": data.armor_class,
            "hit_points": data.hit_points,
            "hit_die": data.hit_die,
            "speed": data.speed,
            "stats": data.stats,
            "skills": data.skills,
            "saves": data.saves,
            "senses": data.senses,
            "languages": data.languages,
            "challenge_rating": data.challenge_rating,
            "xp": data.xp,
            "actions": data.actions,
            "legendary_actions": data.legendary_actions,
            "special_abilities": data.special_abilities,
            "is_public": data.is_public,
        }

        response = self.client.table("template_monsters").insert(monster_data).execute()

        if not response.data:
            raise Exception("Failed to create monster")

        return response.data[0]

    async def update_monster(
        self, monster_id: str, user_id: str, data: TemplateMonsterUpdate
    ) -> dict[str, Any]:
        """Update a template monster."""
        response = (
            self.client.table("template_monsters")
            .select("template_world_id")
            .eq("id", monster_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Monster not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)

        update_data = {}
        if data.name is not None:
            update_data["name"] = data.name
        if data.slug is not None:
            update_data["slug"] = data.slug
        if data.description is not None:
            update_data["description"] = data.description
        if data.image is not None:
            update_data["image"] = data.image
        if data.size is not None:
            update_data["size"] = data.size
        if data.type is not None:
            update_data["type"] = data.type
        if data.alignment is not None:
            update_data["alignment"] = data.alignment
        if data.armor_class is not None:
            update_data["armor_class"] = data.armor_class
        if data.hit_points is not None:
            update_data["hit_points"] = data.hit_points
        if data.hit_die is not None:
            update_data["hit_die"] = data.hit_die
        if data.speed is not None:
            update_data["speed"] = data.speed
        if data.stats is not None:
            update_data["stats"] = data.stats
        if data.skills is not None:
            update_data["skills"] = data.skills
        if data.saves is not None:
            update_data["saves"] = data.saves
        if data.senses is not None:
            update_data["senses"] = data.senses
        if data.languages is not None:
            update_data["languages"] = data.languages
        if data.challenge_rating is not None:
            update_data["challenge_rating"] = data.challenge_rating
        if data.xp is not None:
            update_data["xp"] = data.xp
        if data.actions is not None:
            update_data["actions"] = data.actions
        if data.legendary_actions is not None:
            update_data["legendary_actions"] = data.legendary_actions
        if data.special_abilities is not None:
            update_data["special_abilities"] = data.special_abilities
        if data.is_public is not None:
            update_data["is_public"] = data.is_public

        if not update_data:
            return await self.get_monster(monster_id, user_id)

        response = (
            self.client.table("template_monsters")
            .update(update_data)
            .eq("id", monster_id)
            .execute()
        )

        if not response.data:
            raise NotFoundError("Monster not found")

        return response.data[0]

    async def delete_monster(self, monster_id: str, user_id: str) -> None:
        """Delete a template monster."""
        response = (
            self.client.table("template_monsters")
            .select("template_world_id")
            .eq("id", monster_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Monster not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)
        self.client.table("template_monsters").delete().eq("id", monster_id).execute()

    # ========================================================================
    # Template Items
    # ========================================================================

    async def list_world_items(
        self, world_id: str, user_id: str
    ) -> list[dict[str, Any]]:
        """List all items in a world."""
        self._check_world_ownership(world_id, user_id)

        response = (
            self.client.table("template_items")
            .select("*")
            .eq("template_world_id", world_id)
            .order("name")
            .execute()
        )
        return response.data or []

    async def get_item(self, item_id: str, user_id: str) -> dict[str, Any]:
        """Get a template item by ID."""
        response = (
            self.client.table("template_items")
            .select("*, template_worlds!inner(profile_id, is_public)")
            .eq("id", item_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Item not found")

        item = response.data
        world = item.get("template_worlds", {})

        if not world.get("is_public") and world.get("profile_id") != user_id:
            if not self._is_dev_user(user_id):
                raise ForbiddenError("You don't have access to this item")

        return item

    async def create_item(
        self, world_id: str, user_id: str, data: TemplateItemCreate
    ) -> dict[str, Any]:
        """Create a new template item."""
        self._check_world_ownership(world_id, user_id)

        slug = data.slug or generate_slug(data.name)

        item_data = {
            "template_world_id": world_id,
            "name": data.name,
            "slug": slug,
            "description": data.description,
            "image": data.image,
            "type": data.type,
            "subtype": data.subtype,
            "rarity": data.rarity,
            "requires_attunement": data.requires_attunement,
            "weight": data.weight,
            "cost": data.cost,
            "damage": data.damage,
            "damage_type": data.damage_type,
            "armor_class": data.armor_class,
            "properties": data.properties,
            "effects": data.effects,
            "is_public": data.is_public,
        }

        response = self.client.table("template_items").insert(item_data).execute()

        if not response.data:
            raise Exception("Failed to create item")

        return response.data[0]

    async def update_item(
        self, item_id: str, user_id: str, data: TemplateItemUpdate
    ) -> dict[str, Any]:
        """Update a template item."""
        response = (
            self.client.table("template_items")
            .select("template_world_id")
            .eq("id", item_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Item not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)

        update_data = {}
        if data.name is not None:
            update_data["name"] = data.name
        if data.slug is not None:
            update_data["slug"] = data.slug
        if data.description is not None:
            update_data["description"] = data.description
        if data.image is not None:
            update_data["image"] = data.image
        if data.type is not None:
            update_data["type"] = data.type
        if data.subtype is not None:
            update_data["subtype"] = data.subtype
        if data.rarity is not None:
            update_data["rarity"] = data.rarity
        if data.requires_attunement is not None:
            update_data["requires_attunement"] = data.requires_attunement
        if data.weight is not None:
            update_data["weight"] = data.weight
        if data.cost is not None:
            update_data["cost"] = data.cost
        if data.damage is not None:
            update_data["damage"] = data.damage
        if data.damage_type is not None:
            update_data["damage_type"] = data.damage_type
        if data.armor_class is not None:
            update_data["armor_class"] = data.armor_class
        if data.properties is not None:
            update_data["properties"] = data.properties
        if data.effects is not None:
            update_data["effects"] = data.effects
        if data.is_public is not None:
            update_data["is_public"] = data.is_public

        if not update_data:
            return await self.get_item(item_id, user_id)

        response = (
            self.client.table("template_items")
            .update(update_data)
            .eq("id", item_id)
            .execute()
        )

        if not response.data:
            raise NotFoundError("Item not found")

        return response.data[0]

    async def delete_item(self, item_id: str, user_id: str) -> None:
        """Delete a template item."""
        response = (
            self.client.table("template_items")
            .select("template_world_id")
            .eq("id", item_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Item not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)
        self.client.table("template_items").delete().eq("id", item_id).execute()

    # ========================================================================
    # Template Spells
    # ========================================================================

    async def list_world_spells(
        self, world_id: str, user_id: str
    ) -> list[dict[str, Any]]:
        """List all spells in a world."""
        self._check_world_ownership(world_id, user_id)

        response = (
            self.client.table("template_spells")
            .select("*")
            .eq("template_world_id", world_id)
            .order("level")
            .order("name")
            .execute()
        )
        return response.data or []

    async def get_spell(self, spell_id: str, user_id: str) -> dict[str, Any]:
        """Get a template spell by ID."""
        response = (
            self.client.table("template_spells")
            .select("*, template_worlds!inner(profile_id, is_public)")
            .eq("id", spell_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Spell not found")

        spell = response.data
        world = spell.get("template_worlds", {})

        if not world.get("is_public") and world.get("profile_id") != user_id:
            if not self._is_dev_user(user_id):
                raise ForbiddenError("You don't have access to this spell")

        return spell

    async def create_spell(
        self, world_id: str, user_id: str, data: TemplateSpellCreate
    ) -> dict[str, Any]:
        """Create a new template spell."""
        self._check_world_ownership(world_id, user_id)

        slug = data.slug or generate_slug(data.name)

        spell_data = {
            "template_world_id": world_id,
            "name": data.name,
            "slug": slug,
            "description": data.description,
            "level": data.level,
            "school": data.school,
            "casting_time": data.casting_time,
            "range": data.range,
            "components": data.components,
            "material": data.material,
            "duration": data.duration,
            "concentration": data.concentration,
            "ritual": data.ritual,
            "classes": data.classes,
            "damage": data.damage,
            "damage_type": data.damage_type,
            "save": data.save,
            "higher_levels": data.higher_levels,
            "is_public": data.is_public,
        }

        response = self.client.table("template_spells").insert(spell_data).execute()

        if not response.data:
            raise Exception("Failed to create spell")

        return response.data[0]

    async def update_spell(
        self, spell_id: str, user_id: str, data: TemplateSpellUpdate
    ) -> dict[str, Any]:
        """Update a template spell."""
        response = (
            self.client.table("template_spells")
            .select("template_world_id")
            .eq("id", spell_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Spell not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)

        update_data = {}
        if data.name is not None:
            update_data["name"] = data.name
        if data.slug is not None:
            update_data["slug"] = data.slug
        if data.description is not None:
            update_data["description"] = data.description
        if data.level is not None:
            update_data["level"] = data.level
        if data.school is not None:
            update_data["school"] = data.school
        if data.casting_time is not None:
            update_data["casting_time"] = data.casting_time
        if data.range is not None:
            update_data["range"] = data.range
        if data.components is not None:
            update_data["components"] = data.components
        if data.material is not None:
            update_data["material"] = data.material
        if data.duration is not None:
            update_data["duration"] = data.duration
        if data.concentration is not None:
            update_data["concentration"] = data.concentration
        if data.ritual is not None:
            update_data["ritual"] = data.ritual
        if data.classes is not None:
            update_data["classes"] = data.classes
        if data.damage is not None:
            update_data["damage"] = data.damage
        if data.damage_type is not None:
            update_data["damage_type"] = data.damage_type
        if data.save is not None:
            update_data["save"] = data.save
        if data.higher_levels is not None:
            update_data["higher_levels"] = data.higher_levels
        if data.is_public is not None:
            update_data["is_public"] = data.is_public

        if not update_data:
            return await self.get_spell(spell_id, user_id)

        response = (
            self.client.table("template_spells")
            .update(update_data)
            .eq("id", spell_id)
            .execute()
        )

        if not response.data:
            raise NotFoundError("Spell not found")

        return response.data[0]

    async def delete_spell(self, spell_id: str, user_id: str) -> None:
        """Delete a template spell."""
        response = (
            self.client.table("template_spells")
            .select("template_world_id")
            .eq("id", spell_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Spell not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)
        self.client.table("template_spells").delete().eq("id", spell_id).execute()

    # ========================================================================
    # Template Feats
    # ========================================================================

    async def list_world_feats(
        self, world_id: str, user_id: str
    ) -> list[dict[str, Any]]:
        """List all feats in a world."""
        self._check_world_ownership(world_id, user_id)

        response = (
            self.client.table("template_feats")
            .select("*")
            .eq("template_world_id", world_id)
            .order("name")
            .execute()
        )
        return response.data or []

    async def get_feat(self, feat_id: str, user_id: str) -> dict[str, Any]:
        """Get a template feat by ID."""
        response = (
            self.client.table("template_feats")
            .select("*, template_worlds!inner(profile_id, is_public)")
            .eq("id", feat_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Feat not found")

        feat = response.data
        world = feat.get("template_worlds", {})

        if not world.get("is_public") and world.get("profile_id") != user_id:
            if not self._is_dev_user(user_id):
                raise ForbiddenError("You don't have access to this feat")

        return feat

    async def create_feat(
        self, world_id: str, user_id: str, data: TemplateFeatCreate
    ) -> dict[str, Any]:
        """Create a new template feat."""
        self._check_world_ownership(world_id, user_id)

        slug = data.slug or generate_slug(data.name)

        feat_data = {
            "template_world_id": world_id,
            "name": data.name,
            "slug": slug,
            "description": data.description,
            "prerequisite": data.prerequisite,
            "ability_increase": data.ability_increase,
            "benefits": data.benefits,
            "is_public": data.is_public,
        }

        response = self.client.table("template_feats").insert(feat_data).execute()

        if not response.data:
            raise Exception("Failed to create feat")

        return response.data[0]

    async def update_feat(
        self, feat_id: str, user_id: str, data: TemplateFeatUpdate
    ) -> dict[str, Any]:
        """Update a template feat."""
        response = (
            self.client.table("template_feats")
            .select("template_world_id")
            .eq("id", feat_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Feat not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)

        update_data = {}
        if data.name is not None:
            update_data["name"] = data.name
        if data.slug is not None:
            update_data["slug"] = data.slug
        if data.description is not None:
            update_data["description"] = data.description
        if data.prerequisite is not None:
            update_data["prerequisite"] = data.prerequisite
        if data.ability_increase is not None:
            update_data["ability_increase"] = data.ability_increase
        if data.benefits is not None:
            update_data["benefits"] = data.benefits
        if data.is_public is not None:
            update_data["is_public"] = data.is_public

        if not update_data:
            return await self.get_feat(feat_id, user_id)

        response = (
            self.client.table("template_feats")
            .update(update_data)
            .eq("id", feat_id)
            .execute()
        )

        if not response.data:
            raise NotFoundError("Feat not found")

        return response.data[0]

    async def delete_feat(self, feat_id: str, user_id: str) -> None:
        """Delete a template feat."""
        response = (
            self.client.table("template_feats")
            .select("template_world_id")
            .eq("id", feat_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Feat not found")

        self._check_world_ownership(response.data["template_world_id"], user_id)
        self.client.table("template_feats").delete().eq("id", feat_id).execute()

    # ========================================================================
    # Base Entities (World-independent content library)
    # ========================================================================

    async def list_user_base_characters(self, user_id: str) -> list[dict[str, Any]]:
        """List all base characters owned by the user."""
        response = (
            self.client.table("base_characters")
            .select("*")
            .eq("profile_id", user_id)
            .order("updated_at", desc=True)
            .execute()
        )
        return response.data or []

    async def create_base_character(
        self, user_id: str, data: BaseCharacterCreate
    ) -> dict[str, Any]:
        """Create a new base character."""
        char_data = {
            "profile_id": user_id,
            "name": data.name,
            "slug": generate_slug(data.name),
            "description": data.description,
            "race": data.race,
            "class": data.class_,
            "level": data.level,
            "hp": data.hp,
            "max_hp": data.max_hp,
            "ac": data.ac,
            "speed": data.speed,
            "backstory": data.backstory,
            "pronouns": data.pronouns,
            "alignment": data.alignment,
            "is_public": data.is_public,
        }
        response = self.client.table("base_characters").insert(char_data).execute()
        return response.data[0]

    async def list_user_base_races(self, user_id: str) -> list[dict[str, Any]]:
        """List all base races owned by the user."""
        response = (
            self.client.table("base_races")
            .select("*")
            .eq("profile_id", user_id)
            .order("updated_at", desc=True)
            .execute()
        )
        return response.data or []

    async def create_base_race(
        self, user_id: str, data: BaseRaceCreate
    ) -> dict[str, Any]:
        """Create a new base race."""
        race_data = {
            "profile_id": user_id,
            "name": data.name,
            "slug": generate_slug(data.name),
            "description": data.description,
            "bonuses": data.bonuses,
            "traits": data.traits,
            "languages": data.languages,
            "speed": data.speed,
            "size": data.size,
            "is_public": data.is_public,
        }
        response = self.client.table("base_races").insert(race_data).execute()
        return response.data[0]

    async def list_user_base_classes(self, user_id: str) -> list[dict[str, Any]]:
        """List all base classes owned by the user."""
        response = (
            self.client.table("base_classes")
            .select("*")
            .eq("profile_id", user_id)
            .order("updated_at", desc=True)
            .execute()
        )
        return response.data or []

    async def create_base_class(
        self, user_id: str, data: BaseClassCreate
    ) -> dict[str, Any]:
        """Create a new base class."""
        class_data = {
            "profile_id": user_id,
            "name": data.name,
            "slug": generate_slug(data.name),
            "description": data.description,
            "hit_die": data.hit_die,
            "primary_ability": data.primary_ability,
            "saving_throws": data.saving_throws,
            "armor_proficiencies": data.armor_proficiencies,
            "weapon_proficiencies": data.weapon_proficiencies,
            "skill_choices": data.skill_choices,
            "available_skills": data.available_skills,
            "is_public": data.is_public,
        }
        response = self.client.table("base_classes").insert(class_data).execute()
        return response.data[0]

    async def list_user_base_factions(self, user_id: str) -> list[dict[str, Any]]:
        """List all base factions owned by the user."""
        response = (
            self.client.table("base_factions")
            .select("*")
            .eq("profile_id", user_id)
            .order("updated_at", desc=True)
            .execute()
        )
        return response.data or []

    async def create_base_faction(
        self, user_id: str, data: BaseFactionCreate
    ) -> dict[str, Any]:
        """Create a new base faction."""
        faction_data = {
            "profile_id": user_id,
            "name": data.name,
            "slug": generate_slug(data.name),
            "description": data.description,
            "type": data.type,
            "alignment": data.alignment,
            "goals": data.goals,
            "leader": data.leader,
            "headquarters": data.headquarters,
            "is_public": data.is_public,
        }
        response = self.client.table("base_factions").insert(faction_data).execute()
        return response.data[0]

    async def list_user_base_monsters(self, user_id: str) -> list[dict[str, Any]]:
        """List all base monsters owned by the user."""
        response = (
            self.client.table("base_monsters")
            .select("*")
            .eq("profile_id", user_id)
            .order("updated_at", desc=True)
            .execute()
        )
        return response.data or []

    async def create_base_monster(
        self, user_id: str, data: BaseMonsterCreate
    ) -> dict[str, Any]:
        """Create a new base monster."""
        monster_data = {
            "profile_id": user_id,
            "name": data.name,
            "slug": generate_slug(data.name),
            "description": data.description,
            "size": data.size,
            "type": data.type,
            "alignment": data.alignment,
            "armor_class": data.armor_class,
            "hit_points": data.hit_points,
            "speed": data.speed,
            "challenge_rating": data.challenge_rating,
            "is_public": data.is_public,
        }
        response = self.client.table("base_monsters").insert(monster_data).execute()
        return response.data[0]

    async def list_user_base_items(self, user_id: str) -> list[dict[str, Any]]:
        """List all base items owned by the user."""
        response = (
            self.client.table("base_items")
            .select("*")
            .eq("profile_id", user_id)
            .order("updated_at", desc=True)
            .execute()
        )
        return response.data or []

    async def create_base_item(
        self, user_id: str, data: BaseItemCreate
    ) -> dict[str, Any]:
        """Create a new base item."""
        item_data = {
            "profile_id": user_id,
            "name": data.name,
            "slug": generate_slug(data.name),
            "description": data.description,
            "type": data.type,
            "rarity": data.rarity,
            "requires_attunement": data.requires_attunement,
            "is_public": data.is_public,
        }
        response = self.client.table("base_items").insert(item_data).execute()
        return response.data[0]

    async def list_user_base_spells(self, user_id: str) -> list[dict[str, Any]]:
        """List all base spells owned by the user."""
        response = (
            self.client.table("base_spells")
            .select("*")
            .eq("profile_id", user_id)
            .order("updated_at", desc=True)
            .execute()
        )
        return response.data or []

    async def create_base_spell(
        self, user_id: str, data: BaseSpellCreate
    ) -> dict[str, Any]:
        """Create a new base spell."""
        spell_data = {
            "profile_id": user_id,
            "name": data.name,
            "slug": generate_slug(data.name),
            "description": data.description,
            "level": data.level,
            "school": data.school,
            "casting_time": data.casting_time,
            "range": data.range,
            "duration": data.duration,
            "is_public": data.is_public,
        }
        response = self.client.table("base_spells").insert(spell_data).execute()
        return response.data[0]

    async def list_user_base_feats(self, user_id: str) -> list[dict[str, Any]]:
        """List all base feats owned by the user."""
        response = (
            self.client.table("base_feats")
            .select("*")
            .eq("profile_id", user_id)
            .order("updated_at", desc=True)
            .execute()
        )
        return response.data or []

    async def create_base_feat(
        self, user_id: str, data: BaseFeatCreate
    ) -> dict[str, Any]:
        """Create a new base feat."""
        feat_data = {
            "profile_id": user_id,
            "name": data.name,
            "slug": generate_slug(data.name),
            "description": data.description,
            "prerequisite": data.prerequisite,
            "is_public": data.is_public,
        }
        response = self.client.table("base_feats").insert(feat_data).execute()
        return response.data[0]

    # ========================================================================
    # World Statistics
    # ========================================================================

    async def get_world_stats(
        self, world_id: str, user_id: str
    ) -> dict[str, int]:
        """Get statistics for a world."""
        self._check_world_ownership(world_id, user_id)

        stats = {}

        # Count characters
        chars = (
            self.client.table("template_characters")
            .select("id", count="exact")
            .eq("template_world_id", world_id)
            .execute()
        )
        stats["characters"] = chars.count or 0

        # Count areas
        areas = (
            self.client.table("template_areas")
            .select("id", count="exact")
            .eq("template_world_id", world_id)
            .execute()
        )
        stats["areas"] = areas.count or 0

        # Count pages
        pages = (
            self.client.table("template_pages")
            .select("id", count="exact")
            .eq("template_world_id", world_id)
            .execute()
        )
        stats["pages"] = pages.count or 0

        # Count quests
        quests = (
            self.client.table("template_quests")
            .select("id", count="exact")
            .eq("template_world_id", world_id)
            .execute()
        )
        stats["quests"] = quests.count or 0

        return stats


# Service instance
_workshop_service: WorkshopService | None = None


def get_workshop_service() -> WorkshopService:
    """Get workshop service instance."""
    global _workshop_service
    if _workshop_service is None:
        _workshop_service = WorkshopService()
    return _workshop_service
