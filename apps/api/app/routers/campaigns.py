"""Campaign API router."""

from typing import Any

from fastapi import APIRouter, Depends, Query

from app.core.security import get_current_user
from app.models.campaign import CampaignCreate, CampaignResponse, CampaignUpdate
from app.services.campaign_service import CampaignService, get_campaign_service

router = APIRouter(prefix="/campaigns", tags=["Campaigns"])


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
async def list_campaigns(
    workspace_id: str = Query(..., description="Workspace ID to list campaigns from"),
    status: str | None = Query(None, description="Filter by status"),
    user: dict = Depends(get_current_user),
    service: CampaignService = Depends(get_campaign_service),
) -> dict[str, Any]:
    """List all campaigns in a workspace."""
    campaigns = await service.list_campaigns(workspace_id, user["id"], status)
    return {
        "data": [_serialize(c) for c in campaigns],
        "requestId": "list-campaigns",
    }


@router.post("", response_model=dict, status_code=201)
async def create_campaign(
    data: CampaignCreate,
    user: dict = Depends(get_current_user),
    service: CampaignService = Depends(get_campaign_service),
) -> dict[str, Any]:
    """Create a new campaign."""
    campaign = await service.create_campaign(user["id"], data)
    return {
        "data": _serialize(campaign),
        "requestId": "create-campaign",
    }


@router.get("/{campaign_id}", response_model=dict)
async def get_campaign(
    campaign_id: str,
    user: dict = Depends(get_current_user),
    service: CampaignService = Depends(get_campaign_service),
) -> dict[str, Any]:
    """Get a campaign by ID."""
    campaign = await service.get_campaign(campaign_id, user["id"])
    return {
        "data": _serialize(campaign),
        "requestId": "get-campaign",
    }


@router.patch("/{campaign_id}", response_model=dict)
async def update_campaign(
    campaign_id: str,
    data: CampaignUpdate,
    user: dict = Depends(get_current_user),
    service: CampaignService = Depends(get_campaign_service),
) -> dict[str, Any]:
    """Update a campaign."""
    campaign = await service.update_campaign(campaign_id, user["id"], data)
    return {
        "data": _serialize(campaign),
        "requestId": "update-campaign",
    }


@router.delete("/{campaign_id}", status_code=204)
async def delete_campaign(
    campaign_id: str,
    user: dict = Depends(get_current_user),
    service: CampaignService = Depends(get_campaign_service),
) -> None:
    """Delete a campaign."""
    await service.delete_campaign(campaign_id, user["id"])
