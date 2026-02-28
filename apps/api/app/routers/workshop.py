"""Workshop API router for template content management."""

from typing import Any

from fastapi import APIRouter, Depends, Query

from app.core.security import get_current_user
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
from app.services.workshop_service import WorkshopService, get_workshop_service

router = APIRouter(prefix="/workshop", tags=["Workshop"])


def _serialize(obj: dict[str, Any]) -> dict[str, Any]:
    """Serialize object for JSON response."""
    result = {}
    for k, v in obj.items():
        if hasattr(v, "hex"):
            result[k] = str(v)
        elif isinstance(v, dict):
            result[k] = _serialize(v)
        elif isinstance(v, list):
            result[k] = [_serialize(i) if isinstance(i, dict) else i for i in v]
        else:
            result[k] = v
    return result


# ============================================================================
# Template Worlds
# ============================================================================


@router.get("/worlds", response_model=dict)
async def list_my_worlds(
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all worlds owned by the current user."""
    worlds = await service.list_user_worlds(user["id"])
    return {
        "data": [_serialize(w) for w in worlds],
        "requestId": "list-worlds",
    }


@router.get("/worlds/public", response_model=dict)
async def list_public_worlds(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List public worlds for discovery."""
    worlds = await service.list_public_worlds(limit, offset)
    return {
        "data": [_serialize(w) for w in worlds],
        "requestId": "list-public-worlds",
    }


@router.post("/worlds", response_model=dict, status_code=201)
async def create_world(
    data: TemplateWorldCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new template world."""
    world = await service.create_world(user["id"], data)
    return {
        "data": _serialize(world),
        "requestId": "create-world",
    }


@router.get("/worlds/{world_id}", response_model=dict)
async def get_world(
    world_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Get a template world by ID."""
    world = await service.get_world(world_id, user["id"])
    return {
        "data": _serialize(world),
        "requestId": "get-world",
    }


@router.patch("/worlds/{world_id}", response_model=dict)
async def update_world(
    world_id: str,
    data: TemplateWorldUpdate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Update a template world."""
    world = await service.update_world(world_id, user["id"], data)
    return {
        "data": _serialize(world),
        "requestId": "update-world",
    }


@router.delete("/worlds/{world_id}", status_code=204)
async def delete_world(
    world_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> None:
    """Delete a template world."""
    await service.delete_world(world_id, user["id"])


@router.get("/worlds/{world_id}/stats", response_model=dict)
async def get_world_stats(
    world_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Get statistics for a world."""
    stats = await service.get_world_stats(world_id, user["id"])
    return {
        "data": stats,
        "requestId": "get-world-stats",
    }


# ============================================================================
# Template Characters
# ============================================================================


@router.get("/worlds/{world_id}/characters", response_model=dict)
async def list_world_characters(
    world_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all characters in a world."""
    characters = await service.list_world_characters(world_id, user["id"])
    return {
        "data": [_serialize(c) for c in characters],
        "requestId": "list-characters",
    }


@router.post("/worlds/{world_id}/characters", response_model=dict, status_code=201)
async def create_character(
    world_id: str,
    data: TemplateCharacterCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new template character."""
    character = await service.create_character(world_id, user["id"], data)
    return {
        "data": _serialize(character),
        "requestId": "create-character",
    }


@router.get("/characters/{character_id}", response_model=dict)
async def get_character(
    character_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Get a template character by ID."""
    character = await service.get_character(character_id, user["id"])
    return {
        "data": _serialize(character),
        "requestId": "get-character",
    }


@router.patch("/characters/{character_id}", response_model=dict)
async def update_character(
    character_id: str,
    data: TemplateCharacterUpdate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Update a template character."""
    character = await service.update_character(character_id, user["id"], data)
    return {
        "data": _serialize(character),
        "requestId": "update-character",
    }


@router.delete("/characters/{character_id}", status_code=204)
async def delete_character(
    character_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> None:
    """Delete a template character."""
    await service.delete_character(character_id, user["id"])


# ============================================================================
# Template Areas
# ============================================================================


@router.get("/worlds/{world_id}/areas", response_model=dict)
async def list_world_areas(
    world_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all areas in a world."""
    areas = await service.list_world_areas(world_id, user["id"])
    return {
        "data": [_serialize(a) for a in areas],
        "requestId": "list-areas",
    }


@router.post("/worlds/{world_id}/areas", response_model=dict, status_code=201)
async def create_area(
    world_id: str,
    data: TemplateAreaCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new template area."""
    area = await service.create_area(world_id, user["id"], data)
    return {
        "data": _serialize(area),
        "requestId": "create-area",
    }


@router.get("/areas/{area_id}", response_model=dict)
async def get_area(
    area_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Get a template area by ID."""
    area = await service.get_area(area_id, user["id"])
    return {
        "data": _serialize(area),
        "requestId": "get-area",
    }


@router.patch("/areas/{area_id}", response_model=dict)
async def update_area(
    area_id: str,
    data: TemplateAreaUpdate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Update a template area."""
    area = await service.update_area(area_id, user["id"], data)
    return {
        "data": _serialize(area),
        "requestId": "update-area",
    }


@router.delete("/areas/{area_id}", status_code=204)
async def delete_area(
    area_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> None:
    """Delete a template area."""
    await service.delete_area(area_id, user["id"])


# ============================================================================
# Template Pages
# ============================================================================


@router.get("/worlds/{world_id}/pages", response_model=dict)
async def list_world_pages(
    world_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all pages in a world."""
    pages = await service.list_world_pages(world_id, user["id"])
    return {
        "data": [_serialize(p) for p in pages],
        "requestId": "list-pages",
    }


@router.post("/worlds/{world_id}/pages", response_model=dict, status_code=201)
async def create_page(
    world_id: str,
    data: TemplatePageCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new template page."""
    page = await service.create_page(world_id, user["id"], data)
    return {
        "data": _serialize(page),
        "requestId": "create-page",
    }


@router.get("/pages/{page_id}", response_model=dict)
async def get_page(
    page_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Get a template page by ID."""
    page = await service.get_page(page_id, user["id"])
    return {
        "data": _serialize(page),
        "requestId": "get-page",
    }


@router.patch("/pages/{page_id}", response_model=dict)
async def update_page(
    page_id: str,
    data: TemplatePageUpdate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Update a template page."""
    page = await service.update_page(page_id, user["id"], data)
    return {
        "data": _serialize(page),
        "requestId": "update-page",
    }


@router.delete("/pages/{page_id}", status_code=204)
async def delete_page(
    page_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> None:
    """Delete a template page."""
    await service.delete_page(page_id, user["id"])


# ============================================================================
# Template Quests
# ============================================================================


@router.get("/worlds/{world_id}/quests", response_model=dict)
async def list_world_quests(
    world_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all quests in a world."""
    quests = await service.list_world_quests(world_id, user["id"])
    return {
        "data": [_serialize(q) for q in quests],
        "requestId": "list-quests",
    }


@router.post("/worlds/{world_id}/quests", response_model=dict, status_code=201)
async def create_quest(
    world_id: str,
    data: TemplateQuestCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new template quest."""
    quest = await service.create_quest(world_id, user["id"], data)
    return {
        "data": _serialize(quest),
        "requestId": "create-quest",
    }


@router.get("/quests/{quest_id}", response_model=dict)
async def get_quest(
    quest_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Get a template quest by ID."""
    quest = await service.get_quest(quest_id, user["id"])
    return {
        "data": _serialize(quest),
        "requestId": "get-quest",
    }


@router.patch("/quests/{quest_id}", response_model=dict)
async def update_quest(
    quest_id: str,
    data: TemplateQuestUpdate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Update a template quest."""
    quest = await service.update_quest(quest_id, user["id"], data)
    return {
        "data": _serialize(quest),
        "requestId": "update-quest",
    }


@router.delete("/quests/{quest_id}", status_code=204)
async def delete_quest(
    quest_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> None:
    """Delete a template quest."""
    await service.delete_quest(quest_id, user["id"])


# ============================================================================
# Template Races
# ============================================================================


@router.get("/worlds/{world_id}/races", response_model=dict)
async def list_world_races(
    world_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all races in a world."""
    races = await service.list_world_races(world_id, user["id"])
    return {
        "data": [_serialize(r) for r in races],
        "requestId": "list-races",
    }


@router.post("/worlds/{world_id}/races", response_model=dict, status_code=201)
async def create_race(
    world_id: str,
    data: TemplateRaceCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new template race."""
    race = await service.create_race(world_id, user["id"], data)
    return {
        "data": _serialize(race),
        "requestId": "create-race",
    }


@router.get("/races/{race_id}", response_model=dict)
async def get_race(
    race_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Get a template race by ID."""
    race = await service.get_race(race_id, user["id"])
    return {
        "data": _serialize(race),
        "requestId": "get-race",
    }


@router.patch("/races/{race_id}", response_model=dict)
async def update_race(
    race_id: str,
    data: TemplateRaceUpdate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Update a template race."""
    race = await service.update_race(race_id, user["id"], data)
    return {
        "data": _serialize(race),
        "requestId": "update-race",
    }


@router.delete("/races/{race_id}", status_code=204)
async def delete_race(
    race_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> None:
    """Delete a template race."""
    await service.delete_race(race_id, user["id"])


# ============================================================================
# Template Classes
# ============================================================================


@router.get("/worlds/{world_id}/classes", response_model=dict)
async def list_world_classes(
    world_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all classes in a world."""
    classes = await service.list_world_classes(world_id, user["id"])
    return {
        "data": [_serialize(c) for c in classes],
        "requestId": "list-classes",
    }


@router.post("/worlds/{world_id}/classes", response_model=dict, status_code=201)
async def create_class(
    world_id: str,
    data: TemplateClassCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new template class."""
    cls = await service.create_class(world_id, user["id"], data)
    return {
        "data": _serialize(cls),
        "requestId": "create-class",
    }


@router.get("/classes/{class_id}", response_model=dict)
async def get_class(
    class_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Get a template class by ID."""
    cls = await service.get_class(class_id, user["id"])
    return {
        "data": _serialize(cls),
        "requestId": "get-class",
    }


@router.patch("/classes/{class_id}", response_model=dict)
async def update_class(
    class_id: str,
    data: TemplateClassUpdate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Update a template class."""
    cls = await service.update_class(class_id, user["id"], data)
    return {
        "data": _serialize(cls),
        "requestId": "update-class",
    }


@router.delete("/classes/{class_id}", status_code=204)
async def delete_class(
    class_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> None:
    """Delete a template class."""
    await service.delete_class(class_id, user["id"])


# ============================================================================
# Template Factions
# ============================================================================


@router.get("/worlds/{world_id}/factions", response_model=dict)
async def list_world_factions(
    world_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all factions in a world."""
    factions = await service.list_world_factions(world_id, user["id"])
    return {
        "data": [_serialize(f) for f in factions],
        "requestId": "list-factions",
    }


@router.post("/worlds/{world_id}/factions", response_model=dict, status_code=201)
async def create_faction(
    world_id: str,
    data: TemplateFactionCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new template faction."""
    faction = await service.create_faction(world_id, user["id"], data)
    return {
        "data": _serialize(faction),
        "requestId": "create-faction",
    }


@router.get("/factions/{faction_id}", response_model=dict)
async def get_faction(
    faction_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Get a template faction by ID."""
    faction = await service.get_faction(faction_id, user["id"])
    return {
        "data": _serialize(faction),
        "requestId": "get-faction",
    }


@router.patch("/factions/{faction_id}", response_model=dict)
async def update_faction(
    faction_id: str,
    data: TemplateFactionUpdate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Update a template faction."""
    faction = await service.update_faction(faction_id, user["id"], data)
    return {
        "data": _serialize(faction),
        "requestId": "update-faction",
    }


@router.delete("/factions/{faction_id}", status_code=204)
async def delete_faction(
    faction_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> None:
    """Delete a template faction."""
    await service.delete_faction(faction_id, user["id"])


# ============================================================================
# Template Monsters
# ============================================================================


@router.get("/worlds/{world_id}/monsters", response_model=dict)
async def list_world_monsters(
    world_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all monsters in a world."""
    monsters = await service.list_world_monsters(world_id, user["id"])
    return {
        "data": [_serialize(m) for m in monsters],
        "requestId": "list-monsters",
    }


@router.post("/worlds/{world_id}/monsters", response_model=dict, status_code=201)
async def create_monster(
    world_id: str,
    data: TemplateMonsterCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new template monster."""
    monster = await service.create_monster(world_id, user["id"], data)
    return {
        "data": _serialize(monster),
        "requestId": "create-monster",
    }


@router.get("/monsters/{monster_id}", response_model=dict)
async def get_monster(
    monster_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Get a template monster by ID."""
    monster = await service.get_monster(monster_id, user["id"])
    return {
        "data": _serialize(monster),
        "requestId": "get-monster",
    }


@router.patch("/monsters/{monster_id}", response_model=dict)
async def update_monster(
    monster_id: str,
    data: TemplateMonsterUpdate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Update a template monster."""
    monster = await service.update_monster(monster_id, user["id"], data)
    return {
        "data": _serialize(monster),
        "requestId": "update-monster",
    }


@router.delete("/monsters/{monster_id}", status_code=204)
async def delete_monster(
    monster_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> None:
    """Delete a template monster."""
    await service.delete_monster(monster_id, user["id"])


# ============================================================================
# Template Items
# ============================================================================


@router.get("/worlds/{world_id}/items", response_model=dict)
async def list_world_items(
    world_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all items in a world."""
    items = await service.list_world_items(world_id, user["id"])
    return {
        "data": [_serialize(i) for i in items],
        "requestId": "list-items",
    }


@router.post("/worlds/{world_id}/items", response_model=dict, status_code=201)
async def create_item(
    world_id: str,
    data: TemplateItemCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new template item."""
    item = await service.create_item(world_id, user["id"], data)
    return {
        "data": _serialize(item),
        "requestId": "create-item",
    }


@router.get("/items/{item_id}", response_model=dict)
async def get_item(
    item_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Get a template item by ID."""
    item = await service.get_item(item_id, user["id"])
    return {
        "data": _serialize(item),
        "requestId": "get-item",
    }


@router.patch("/items/{item_id}", response_model=dict)
async def update_item(
    item_id: str,
    data: TemplateItemUpdate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Update a template item."""
    item = await service.update_item(item_id, user["id"], data)
    return {
        "data": _serialize(item),
        "requestId": "update-item",
    }


@router.delete("/items/{item_id}", status_code=204)
async def delete_item(
    item_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> None:
    """Delete a template item."""
    await service.delete_item(item_id, user["id"])


# ============================================================================
# Template Spells
# ============================================================================


@router.get("/worlds/{world_id}/spells", response_model=dict)
async def list_world_spells(
    world_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all spells in a world."""
    spells = await service.list_world_spells(world_id, user["id"])
    return {
        "data": [_serialize(s) for s in spells],
        "requestId": "list-spells",
    }


@router.post("/worlds/{world_id}/spells", response_model=dict, status_code=201)
async def create_spell(
    world_id: str,
    data: TemplateSpellCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new template spell."""
    spell = await service.create_spell(world_id, user["id"], data)
    return {
        "data": _serialize(spell),
        "requestId": "create-spell",
    }


@router.get("/spells/{spell_id}", response_model=dict)
async def get_spell(
    spell_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Get a template spell by ID."""
    spell = await service.get_spell(spell_id, user["id"])
    return {
        "data": _serialize(spell),
        "requestId": "get-spell",
    }


@router.patch("/spells/{spell_id}", response_model=dict)
async def update_spell(
    spell_id: str,
    data: TemplateSpellUpdate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Update a template spell."""
    spell = await service.update_spell(spell_id, user["id"], data)
    return {
        "data": _serialize(spell),
        "requestId": "update-spell",
    }


@router.delete("/spells/{spell_id}", status_code=204)
async def delete_spell(
    spell_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> None:
    """Delete a template spell."""
    await service.delete_spell(spell_id, user["id"])


# ============================================================================
# Template Feats
# ============================================================================


@router.get("/worlds/{world_id}/feats", response_model=dict)
async def list_world_feats(
    world_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all feats in a world."""
    feats = await service.list_world_feats(world_id, user["id"])
    return {
        "data": [_serialize(f) for f in feats],
        "requestId": "list-feats",
    }


@router.post("/worlds/{world_id}/feats", response_model=dict, status_code=201)
async def create_feat(
    world_id: str,
    data: TemplateFeatCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new template feat."""
    feat = await service.create_feat(world_id, user["id"], data)
    return {
        "data": _serialize(feat),
        "requestId": "create-feat",
    }


@router.get("/feats/{feat_id}", response_model=dict)
async def get_feat(
    feat_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Get a template feat by ID."""
    feat = await service.get_feat(feat_id, user["id"])
    return {
        "data": _serialize(feat),
        "requestId": "get-feat",
    }


@router.patch("/feats/{feat_id}", response_model=dict)
async def update_feat(
    feat_id: str,
    data: TemplateFeatUpdate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Update a template feat."""
    feat = await service.update_feat(feat_id, user["id"], data)
    return {
        "data": _serialize(feat),
        "requestId": "update-feat",
    }


@router.delete("/feats/{feat_id}", status_code=204)
async def delete_feat(
    feat_id: str,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> None:
    """Delete a template feat."""
    await service.delete_feat(feat_id, user["id"])


# ============================================================================
# Base Entities (World-independent content library)
# ============================================================================


# Base Characters
@router.get("/base/characters", response_model=dict)
async def list_my_base_characters(
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all base characters owned by the current user."""
    characters = await service.list_user_base_characters(user["id"])
    return {
        "data": [_serialize(c) for c in characters],
        "requestId": "list-base-characters",
    }


@router.post("/base/characters", response_model=dict, status_code=201)
async def create_base_character(
    data: BaseCharacterCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new base character."""
    character = await service.create_base_character(user["id"], data)
    return {
        "data": _serialize(character),
        "requestId": "create-base-character",
    }


# Base Races
@router.get("/base/races", response_model=dict)
async def list_my_base_races(
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all base races owned by the current user."""
    races = await service.list_user_base_races(user["id"])
    return {
        "data": [_serialize(r) for r in races],
        "requestId": "list-base-races",
    }


@router.post("/base/races", response_model=dict, status_code=201)
async def create_base_race(
    data: BaseRaceCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new base race."""
    race = await service.create_base_race(user["id"], data)
    return {
        "data": _serialize(race),
        "requestId": "create-base-race",
    }


# Base Classes
@router.get("/base/classes", response_model=dict)
async def list_my_base_classes(
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all base classes owned by the current user."""
    classes = await service.list_user_base_classes(user["id"])
    return {
        "data": [_serialize(c) for c in classes],
        "requestId": "list-base-classes",
    }


@router.post("/base/classes", response_model=dict, status_code=201)
async def create_base_class(
    data: BaseClassCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new base class."""
    cls = await service.create_base_class(user["id"], data)
    return {
        "data": _serialize(cls),
        "requestId": "create-base-class",
    }


# Base Factions
@router.get("/base/factions", response_model=dict)
async def list_my_base_factions(
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all base factions owned by the current user."""
    factions = await service.list_user_base_factions(user["id"])
    return {
        "data": [_serialize(f) for f in factions],
        "requestId": "list-base-factions",
    }


@router.post("/base/factions", response_model=dict, status_code=201)
async def create_base_faction(
    data: BaseFactionCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new base faction."""
    faction = await service.create_base_faction(user["id"], data)
    return {
        "data": _serialize(faction),
        "requestId": "create-base-faction",
    }


# Base Monsters
@router.get("/base/monsters", response_model=dict)
async def list_my_base_monsters(
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all base monsters owned by the current user."""
    monsters = await service.list_user_base_monsters(user["id"])
    return {
        "data": [_serialize(m) for m in monsters],
        "requestId": "list-base-monsters",
    }


@router.post("/base/monsters", response_model=dict, status_code=201)
async def create_base_monster(
    data: BaseMonsterCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new base monster."""
    monster = await service.create_base_monster(user["id"], data)
    return {
        "data": _serialize(monster),
        "requestId": "create-base-monster",
    }


# Base Items
@router.get("/base/items", response_model=dict)
async def list_my_base_items(
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all base items owned by the current user."""
    items = await service.list_user_base_items(user["id"])
    return {
        "data": [_serialize(i) for i in items],
        "requestId": "list-base-items",
    }


@router.post("/base/items", response_model=dict, status_code=201)
async def create_base_item(
    data: BaseItemCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new base item."""
    item = await service.create_base_item(user["id"], data)
    return {
        "data": _serialize(item),
        "requestId": "create-base-item",
    }


# Base Spells
@router.get("/base/spells", response_model=dict)
async def list_my_base_spells(
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all base spells owned by the current user."""
    spells = await service.list_user_base_spells(user["id"])
    return {
        "data": [_serialize(s) for s in spells],
        "requestId": "list-base-spells",
    }


@router.post("/base/spells", response_model=dict, status_code=201)
async def create_base_spell(
    data: BaseSpellCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new base spell."""
    spell = await service.create_base_spell(user["id"], data)
    return {
        "data": _serialize(spell),
        "requestId": "create-base-spell",
    }


# Base Feats
@router.get("/base/feats", response_model=dict)
async def list_my_base_feats(
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """List all base feats owned by the current user."""
    feats = await service.list_user_base_feats(user["id"])
    return {
        "data": [_serialize(f) for f in feats],
        "requestId": "list-base-feats",
    }


@router.post("/base/feats", response_model=dict, status_code=201)
async def create_base_feat(
    data: BaseFeatCreate,
    user: dict = Depends(get_current_user),
    service: WorkshopService = Depends(get_workshop_service),
) -> dict[str, Any]:
    """Create a new base feat."""
    feat = await service.create_base_feat(user["id"], data)
    return {
        "data": _serialize(feat),
        "requestId": "create-base-feat",
    }
