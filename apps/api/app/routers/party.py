"""Party and lobby management API router."""

from typing import Any

from fastapi import APIRouter, Depends

from app.core.security import get_current_user
from app.models.party import (
    JoinCampaignRequest,
    SelectCharacterRequest,
)
from app.services.party_service import PartyService, get_party_service

router = APIRouter(prefix="/campaigns", tags=["Party"])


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


# IMPORTANT: Static routes must come BEFORE dynamic routes (/{campaign_id})
@router.get("/my-campaigns", response_model=dict)
async def get_my_campaigns(
    user: dict = Depends(get_current_user),
    service: PartyService = Depends(get_party_service),
) -> dict[str, Any]:
    """Get all campaigns the user is a member of."""
    result = await service.get_user_campaigns(user["id"])
    return {
        "data": [_serialize(c) for c in result],
        "requestId": "my-campaigns",
    }


@router.post("/join", response_model=dict)
async def join_campaign(
    data: JoinCampaignRequest,
    user: dict = Depends(get_current_user),
    service: PartyService = Depends(get_party_service),
) -> dict[str, Any]:
    """Join a campaign using an invite code."""
    result = await service.join_campaign(data.invite_code, user["id"])
    return {
        "data": _serialize(result),
        "requestId": "join-campaign",
    }


@router.get("/{campaign_id}/lobby", response_model=dict)
async def get_lobby(
    campaign_id: str,
    user: dict = Depends(get_current_user),
    service: PartyService = Depends(get_party_service),
) -> dict[str, Any]:
    """Get lobby information for a campaign."""
    result = await service.get_lobby(campaign_id)
    return {
        "data": _serialize(result),
        "requestId": "get-lobby",
    }


@router.post("/{campaign_id}/leave", response_model=dict)
async def leave_campaign(
    campaign_id: str,
    user: dict = Depends(get_current_user),
    service: PartyService = Depends(get_party_service),
) -> dict[str, Any]:
    """Leave a campaign."""
    await service.leave_campaign(campaign_id, user["id"])
    return {
        "data": {"message": "Left campaign successfully"},
        "requestId": "leave-campaign",
    }


@router.delete("/{campaign_id}/members/{target_user_id}", response_model=dict)
async def kick_member(
    campaign_id: str,
    target_user_id: str,
    user: dict = Depends(get_current_user),
    service: PartyService = Depends(get_party_service),
) -> dict[str, Any]:
    """Kick a member from the campaign (host/admin only)."""
    result = await service.kick_member(campaign_id, user["id"], target_user_id)
    return {
        "data": _serialize(result),
        "requestId": "kick-member",
    }


@router.post("/{campaign_id}/select-character", response_model=dict)
async def select_character(
    campaign_id: str,
    data: SelectCharacterRequest,
    user: dict = Depends(get_current_user),
    service: PartyService = Depends(get_party_service),
) -> dict[str, Any]:
    """Select a character for the campaign."""
    result = await service.select_character(campaign_id, user["id"], data)
    return {
        "data": _serialize(result),
        "requestId": "select-character",
    }


@router.post("/{campaign_id}/regenerate-invite", response_model=dict)
async def regenerate_invite(
    campaign_id: str,
    user: dict = Depends(get_current_user),
    service: PartyService = Depends(get_party_service),
) -> dict[str, Any]:
    """Generate a new invite code for the campaign."""
    result = await service.generate_invite_code(campaign_id, user["id"])
    return {
        "data": _serialize(result),
        "requestId": "regenerate-invite",
    }


@router.patch("/{campaign_id}/members/{target_user_id}/role", response_model=dict)
async def update_member_role(
    campaign_id: str,
    target_user_id: str,
    role: str,
    user: dict = Depends(get_current_user),
    service: PartyService = Depends(get_party_service),
) -> dict[str, Any]:
    """Update a member's role (host only)."""
    result = await service.update_member_role(
        campaign_id, user["id"], target_user_id, role
    )
    return {
        "data": _serialize(result),
        "requestId": "update-member-role",
    }
