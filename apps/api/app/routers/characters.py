"""Character API router."""

from typing import Any

from fastapi import APIRouter, Depends, Query

from app.core.security import get_current_user
from app.models.character import CharacterCreate, CharacterUpdate
from app.services.character_service import CharacterService, get_character_service

router = APIRouter(prefix="/characters", tags=["Characters"])


def _serialize(obj: dict[str, Any]) -> dict[str, Any]:
    """Serialize object for JSON response."""
    result = {}
    for k, v in obj.items():
        if hasattr(v, "hex"):
            result[k] = str(v)
        elif isinstance(v, dict):
            result[k] = _serialize(v)
        else:
            result[k] = v
    return result


@router.get("", response_model=dict)
async def list_characters(
    campaign_id: str = Query(..., description="Campaign ID to list characters from"),
    user: dict = Depends(get_current_user),
    service: CharacterService = Depends(get_character_service),
) -> dict[str, Any]:
    """List all characters in a campaign."""
    characters = await service.list_characters(campaign_id, user["id"])
    return {
        "data": [_serialize(c) for c in characters],
        "requestId": "list-characters",
    }


@router.post("", response_model=dict, status_code=201)
async def create_character(
    data: CharacterCreate,
    user: dict = Depends(get_current_user),
    service: CharacterService = Depends(get_character_service),
) -> dict[str, Any]:
    """Create a new character."""
    character = await service.create_character(user["id"], data)
    return {
        "data": _serialize(character),
        "requestId": "create-character",
    }


@router.get("/{character_id}", response_model=dict)
async def get_character(
    character_id: str,
    user: dict = Depends(get_current_user),
    service: CharacterService = Depends(get_character_service),
) -> dict[str, Any]:
    """Get a character by ID."""
    character = await service.get_character(character_id, user["id"])
    return {
        "data": _serialize(character),
        "requestId": "get-character",
    }


@router.patch("/{character_id}", response_model=dict)
async def update_character(
    character_id: str,
    data: CharacterUpdate,
    user: dict = Depends(get_current_user),
    service: CharacterService = Depends(get_character_service),
) -> dict[str, Any]:
    """Update a character."""
    character = await service.update_character(character_id, user["id"], data)
    return {
        "data": _serialize(character),
        "requestId": "update-character",
    }


@router.delete("/{character_id}", status_code=204)
async def delete_character(
    character_id: str,
    user: dict = Depends(get_current_user),
    service: CharacterService = Depends(get_character_service),
) -> None:
    """Delete a character."""
    await service.delete_character(character_id, user["id"])
