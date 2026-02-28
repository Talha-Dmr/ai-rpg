"""World API router for browsing public template worlds."""

from typing import Any

from fastapi import APIRouter, Depends, Query

from app.core.security import get_current_user_optional
from app.models.world import WorldListParams
from app.services.world_service import WorldService, get_world_service

router = APIRouter(prefix="/worlds", tags=["Worlds"])


def _serialize(obj: dict[str, Any]) -> dict[str, Any]:
    """Serialize object for JSON response."""
    result = {}
    for k, v in obj.items():
        if hasattr(v, "hex"):
            result[k] = str(v)
        elif isinstance(v, dict):
            result[k] = _serialize(v)
        elif isinstance(v, list):
            result[k] = [_serialize(item) if isinstance(item, dict) else item for item in v]
        else:
            result[k] = v
    return result


@router.get("", response_model=dict)
async def list_worlds(
    search: str | None = Query(None, description="Search by name or description"),
    theme: str | None = Query(None, description="Filter by theme"),
    sort: str = Query("popular", description="Sort by: popular, new, name"),
    limit: int = Query(20, ge=1, le=100, description="Number of results"),
    offset: int = Query(0, ge=0, description="Offset for pagination"),
    service: WorldService = Depends(get_world_service),
) -> dict[str, Any]:
    """List public template worlds with optional filtering."""
    params = WorldListParams(
        search=search,
        theme=theme,
        sort=sort,
        limit=limit,
        offset=offset,
    )
    worlds = await service.list_worlds(params)
    return {
        "data": [_serialize(w) for w in worlds],
        "requestId": "list-worlds",
    }


@router.get("/themes", response_model=dict)
async def list_themes(
    service: WorldService = Depends(get_world_service),
) -> dict[str, Any]:
    """Get list of available world themes."""
    themes = await service.get_themes()
    return {
        "data": themes,
        "requestId": "list-themes",
    }


@router.get("/{world_id}", response_model=dict)
async def get_world(
    world_id: str,
    service: WorldService = Depends(get_world_service),
) -> dict[str, Any]:
    """Get a single world by ID with full details."""
    world = await service.get_world(world_id)
    return {
        "data": _serialize(world),
        "requestId": "get-world",
    }


@router.get("/{world_id}/content", response_model=dict)
async def get_world_content(
    world_id: str,
    service: WorldService = Depends(get_world_service),
) -> dict[str, Any]:
    """Get world content: characters, quests, areas, and lore."""
    content = await service.get_world_content(world_id)
    return {
        "data": _serialize(content),
        "requestId": "get-world-content",
    }
