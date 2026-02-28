"""Encounters API router for turn-based combat."""

import logging
from typing import Any

from fastapi import APIRouter, Depends

from app.core.security import get_current_user
from app.models.encounter import (
    ApplyDamageRequest,
    Combatant,
    EndTurnRequest,
    HealRequest,
    RunNPCTurnRequest,
    StartEncounterRequest,
)
from app.services.campaign_service import CampaignService, get_campaign_service
from app.services.encounter_service import (
    EncounterService,
    get_encounter_service,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/campaigns/{campaign_id}/encounters", tags=["Encounters"])


def _serialize(obj: dict[str, Any] | object) -> dict[str, Any]:
    """Serialize object for JSON response."""
    if hasattr(obj, "model_dump"):
        obj = obj.model_dump()
    if not isinstance(obj, dict):
        return {}

    result = {}
    for k, v in obj.items():
        if hasattr(v, "hex"):
            result[k] = str(v)
        elif isinstance(v, dict):
            result[k] = _serialize(v)
        elif isinstance(v, list):
            result[k] = [
                _serialize(item) if isinstance(item, dict) else item for item in v
            ]
        else:
            result[k] = v
    return result


@router.post("/start", response_model=dict, status_code=201)
async def start_encounter(
    campaign_id: str,
    data: StartEncounterRequest,
    user: dict = Depends(get_current_user),
    encounter_service: EncounterService = Depends(get_encounter_service),
    campaign_service: CampaignService = Depends(get_campaign_service),
) -> dict[str, Any]:
    """
    Start a new encounter with initiative rolls.

    This endpoint:
    1. Gets all player characters in the campaign
    2. Rolls initiative for each character
    3. Creates an encounter with sorted turn order
    4. Returns the encounter state and initiative rolls
    """
    # Verify user has access to the campaign
    await campaign_service.get_campaign(campaign_id, user["id"])

    result = await encounter_service.start_encounter(
        campaign_id=campaign_id,
        user_id=user["id"],
        request_id=data.request_id,
        event_choice_roll_id=data.event_choice_roll_id,
        is_multiplayer=data.is_multiplayer,
        custom_combatants=data.combatants,
    )

    return {
        "data": {
            "encounter": _serialize(result.encounter),
            "initiative_rolls": result.initiative_rolls,
        },
        "requestId": data.request_id,
    }


@router.get("/active", response_model=dict)
async def get_active_encounter(
    campaign_id: str,
    user: dict = Depends(get_current_user),
    encounter_service: EncounterService = Depends(get_encounter_service),
    campaign_service: CampaignService = Depends(get_campaign_service),
) -> dict[str, Any]:
    """Get the active encounter for a campaign."""
    # Verify user has access to the campaign
    await campaign_service.get_campaign(campaign_id, user["id"])

    encounter = await encounter_service.get_active_encounter(campaign_id, user["id"])

    if not encounter:
        return {
            "data": None,
            "requestId": "get-active-encounter",
        }

    return {
        "data": _serialize(encounter),
        "requestId": "get-active-encounter",
    }


@router.post("/end-turn", response_model=dict)
async def end_player_turn(
    campaign_id: str,
    data: EndTurnRequest,
    user: dict = Depends(get_current_user),
    encounter_service: EncounterService = Depends(get_encounter_service),
    campaign_service: CampaignService = Depends(get_campaign_service),
) -> dict[str, Any]:
    """
    End the current player's turn.

    Advances to the next combatant in the turn order.
    Skips dead combatants automatically.
    """
    # Verify user has access to the campaign
    await campaign_service.get_campaign(campaign_id, user["id"])

    encounter = await encounter_service.end_player_turn(
        campaign_id=campaign_id,
        user_id=user["id"],
        request_id=data.request_id,
        entity_id=data.entity_id,
        current_turn_entity_id=data.current_turn_entity_id,
    )

    return {
        "data": _serialize(encounter),
        "requestId": data.request_id,
    }


@router.post("/run-npc-turn", response_model=dict)
async def run_npc_turn(
    campaign_id: str,
    data: RunNPCTurnRequest,
    user: dict = Depends(get_current_user),
    encounter_service: EncounterService = Depends(get_encounter_service),
    campaign_service: CampaignService = Depends(get_campaign_service),
) -> dict[str, Any]:
    """
    Run an NPC's turn using GM AI.

    The GM will generate an appropriate action for the NPC
    based on the current combat state.
    """
    # Verify user has access to the campaign
    await campaign_service.get_campaign(campaign_id, user["id"])

    result = await encounter_service.run_npc_turn(
        campaign_id=campaign_id,
        user_id=user["id"],
        request_id=data.request_id,
        is_multiplayer=data.is_multiplayer,
        current_turn_entity_id=data.current_turn_entity_id,
    )

    return {
        "data": {
            "encounter": _serialize(result.encounter),
            "action_description": result.action_description,
            "gm_event_id": str(result.gm_event_id) if result.gm_event_id else None,
        },
        "requestId": data.request_id,
    }


@router.post("/apply-damage", response_model=dict)
async def apply_damage(
    campaign_id: str,
    data: ApplyDamageRequest,
    user: dict = Depends(get_current_user),
    encounter_service: EncounterService = Depends(get_encounter_service),
    campaign_service: CampaignService = Depends(get_campaign_service),
) -> dict[str, Any]:
    """Apply damage to a combatant in the encounter."""
    # Verify user has access to the campaign
    await campaign_service.get_campaign(campaign_id, user["id"])

    encounter = await encounter_service.apply_damage(
        campaign_id=campaign_id,
        user_id=user["id"],
        combatant_id=data.combatant_id,
        damage=data.damage,
        damage_type=data.damage_type,
    )

    return {
        "data": _serialize(encounter),
        "requestId": "apply-damage",
    }


@router.post("/heal", response_model=dict)
async def heal_combatant(
    campaign_id: str,
    data: HealRequest,
    user: dict = Depends(get_current_user),
    encounter_service: EncounterService = Depends(get_encounter_service),
    campaign_service: CampaignService = Depends(get_campaign_service),
) -> dict[str, Any]:
    """Heal a combatant in the encounter."""
    # Verify user has access to the campaign
    await campaign_service.get_campaign(campaign_id, user["id"])

    encounter = await encounter_service.heal(
        campaign_id=campaign_id,
        user_id=user["id"],
        combatant_id=data.combatant_id,
        amount=data.amount,
    )

    return {
        "data": _serialize(encounter),
        "requestId": "heal",
    }


@router.post("/add-combatant", response_model=dict)
async def add_combatant(
    campaign_id: str,
    data: Combatant,
    user: dict = Depends(get_current_user),
    encounter_service: EncounterService = Depends(get_encounter_service),
    campaign_service: CampaignService = Depends(get_campaign_service),
) -> dict[str, Any]:
    """Add a new combatant to an active encounter."""
    # Verify user has access to the campaign
    await campaign_service.get_campaign(campaign_id, user["id"])

    encounter = await encounter_service.add_combatant(
        campaign_id=campaign_id,
        user_id=user["id"],
        combatant=data,
    )

    return {
        "data": _serialize(encounter),
        "requestId": "add-combatant",
    }


@router.delete("/combatants/{combatant_id}", response_model=dict)
async def remove_combatant(
    campaign_id: str,
    combatant_id: str,
    user: dict = Depends(get_current_user),
    encounter_service: EncounterService = Depends(get_encounter_service),
    campaign_service: CampaignService = Depends(get_campaign_service),
) -> dict[str, Any]:
    """Remove a combatant from an active encounter."""
    # Verify user has access to the campaign
    await campaign_service.get_campaign(campaign_id, user["id"])

    encounter = await encounter_service.remove_combatant(
        campaign_id=campaign_id,
        user_id=user["id"],
        combatant_id=combatant_id,
    )

    return {
        "data": _serialize(encounter),
        "requestId": "remove-combatant",
    }


@router.post("/end", response_model=dict)
async def end_encounter(
    campaign_id: str,
    user: dict = Depends(get_current_user),
    encounter_service: EncounterService = Depends(get_encounter_service),
    campaign_service: CampaignService = Depends(get_campaign_service),
) -> dict[str, Any]:
    """End the active encounter."""
    # Verify user has access to the campaign
    await campaign_service.get_campaign(campaign_id, user["id"])

    encounter = await encounter_service.end_encounter(
        campaign_id=campaign_id,
        user_id=user["id"],
    )

    return {
        "data": _serialize(encounter),
        "requestId": "end-encounter",
    }
