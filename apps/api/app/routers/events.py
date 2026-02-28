"""Events API router for game events."""

import json
import logging
from datetime import datetime
from typing import Any

from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse

from app.core.security import get_current_user
from app.models.event import (
    CreateEventResult,
    DiceRollRequest,
    EventCreate,
    EventResponse,
)
from app.services.campaign_service import CampaignService, get_campaign_service
from app.services.dice_service import DiceService, get_dice_service
from app.services.event_service import EventService, get_event_service
from app.services.gm_service import GMService, get_gm_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/campaigns/{campaign_id}/events", tags=["Events"])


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
async def list_events(
    campaign_id: str,
    limit: int = Query(50, ge=1, le=100, description="Number of events to return"),
    before: datetime | None = Query(None, description="Get events before this timestamp"),
    event_type: str | None = Query(None, description="Filter by event type"),
    user: dict = Depends(get_current_user),
    event_service: EventService = Depends(get_event_service),
    campaign_service: CampaignService = Depends(get_campaign_service),
) -> dict[str, Any]:
    """List events for a campaign with pagination."""
    # Verify user has access to the campaign
    await campaign_service.get_campaign(campaign_id, user["id"])

    events = await event_service.list_events(
        campaign_id, limit=limit, before=before, event_type=event_type
    )

    return {
        "data": [_serialize(e) for e in events],
        "requestId": "list-events",
    }


@router.post("", response_model=dict, status_code=201)
async def create_event(
    campaign_id: str,
    data: EventCreate,
    generate_gm_response: bool = Query(
        True, description="Whether to generate a GM response"
    ),
    user: dict = Depends(get_current_user),
    event_service: EventService = Depends(get_event_service),
    campaign_service: CampaignService = Depends(get_campaign_service),
    gm_service: GMService = Depends(get_gm_service),
) -> dict[str, Any]:
    """
    Submit a user action and optionally get a GM response.

    This endpoint:
    1. Saves the user action as an event
    2. If generate_gm_response is True and event type is user_action,
       generates a GM response using Gemini AI
    3. Returns both the user event and GM event (if generated)
    """
    # Verify user has access to the campaign
    campaign = await campaign_service.get_campaign(campaign_id, user["id"])

    # Create the user event
    user_event = await event_service.create_event(campaign_id, user["id"], data)

    result: dict[str, Any] = {
        "user_event": _serialize(user_event),
        "gm_event": None,
    }

    # Generate GM response if requested and this is a user action
    if generate_gm_response and data.type.value == "user_action":
        try:
            # Get recent events for context
            recent_events = await event_service.get_recent_events(
                campaign_id, limit=10
            )

            # Get character info (if available)
            character_info = None
            if user_event.get("created_by"):
                # Try to get the user's active character for this campaign
                # For now, we'll pass None - this can be enhanced later
                pass

            # Generate GM response
            gm_content = await gm_service.generate_response(
                campaign_context=campaign,
                character_info=character_info,
                user_action=data.content,
                recent_events=recent_events,
            )

            if gm_content:
                gm_event = await event_service.create_gm_event(
                    campaign_id, gm_content
                )
                result["gm_event"] = _serialize(gm_event)
        except Exception as e:
            # Log error but don't fail the request
            logger.error(f"Failed to generate GM response: {e}")
            # The user event was still created successfully

    return {
        "data": result,
        "requestId": "create-event",
    }


@router.get("/{event_id}", response_model=dict)
async def get_event(
    campaign_id: str,
    event_id: str,
    user: dict = Depends(get_current_user),
    event_service: EventService = Depends(get_event_service),
    campaign_service: CampaignService = Depends(get_campaign_service),
) -> dict[str, Any]:
    """Get a specific event by ID."""
    # Verify user has access to the campaign
    await campaign_service.get_campaign(campaign_id, user["id"])

    event = await event_service.get_event(event_id)

    return {
        "data": _serialize(event),
        "requestId": "get-event",
    }


@router.delete("/{event_id}", status_code=204)
async def delete_event(
    campaign_id: str,
    event_id: str,
    user: dict = Depends(get_current_user),
    event_service: EventService = Depends(get_event_service),
    campaign_service: CampaignService = Depends(get_campaign_service),
) -> None:
    """Delete an event (only if you created it)."""
    # Verify user has access to the campaign
    await campaign_service.get_campaign(campaign_id, user["id"])

    await event_service.delete_event(event_id, user["id"])


@router.post("/dice-roll", response_model=dict, status_code=201)
async def create_dice_roll(
    campaign_id: str,
    data: DiceRollRequest,
    generate_gm_response: bool = Query(
        True, description="Whether to generate a GM response based on the roll"
    ),
    user: dict = Depends(get_current_user),
    event_service: EventService = Depends(get_event_service),
    campaign_service: CampaignService = Depends(get_campaign_service),
    gm_service: GMService = Depends(get_gm_service),
    dice_service: DiceService = Depends(get_dice_service),
) -> dict[str, Any]:
    """
    Roll dice and create a dice roll event.

    Supports:
    - d20 rolls with advantage/disadvantage
    - Custom dice notation (e.g., "2d6+3")
    - Damage rolls (with critical hit doubling)

    Optionally generates a GM response based on the roll result.
    """
    # Verify user has access to the campaign
    campaign = await campaign_service.get_campaign(campaign_id, user["id"])

    # Perform the roll
    if data.dice_notation:
        # Custom dice notation
        result = dice_service.roll_dice(
            notation=data.dice_notation,
            roll_type=data.roll_type,
            description=data.description,
        )
    elif data.roll_type.value in ["attack", "skill_check", "saving_throw"]:
        # d20 roll
        result = dice_service.roll_d20(
            modifier=data.modifier,
            mode=data.mode,
            roll_type=data.roll_type,
            description=data.description,
        )
    elif data.roll_type.value == "damage":
        # Damage roll
        if not data.dice_notation:
            raise ValueError("Damage rolls require dice_notation")
        result = dice_service.roll_damage(
            dice_notation=data.dice_notation,
            modifier=data.modifier,
            is_critical=data.is_critical,
        )
    else:
        # Default: roll a d20
        result = dice_service.roll_d20(
            modifier=data.modifier,
            mode=data.mode,
            roll_type=data.roll_type,
            description=data.description,
        )

    # Convert result to dict
    roll_data = dice_service.to_dict(result)

    # Create dice roll event
    roll_event = await event_service.create_event(
        campaign_id,
        user["id"],
        EventCreate(
            type="dice_roll",
            content=roll_data["message"],
            metadata=roll_data,
        ),
    )

    result_data: dict[str, Any] = {
        "roll_event": _serialize(roll_event),
        "roll_result": roll_data,
        "gm_event": None,
    }

    # Generate GM response if requested
    if generate_gm_response:
        try:
            # Get recent events for context
            recent_events = await event_service.get_recent_events(campaign_id, limit=10)

            # Build context with roll result
            roll_context = f"[DICE ROLL] {roll_data['message']}"
            if result.is_critical_hit:
                roll_context += " This is a CRITICAL HIT!"
            elif result.is_critical_miss:
                roll_context += " This is a CRITICAL MISS!"

            # Generate GM response incorporating the roll
            gm_content = await gm_service.generate_response(
                campaign_context=campaign,
                character_info=None,
                user_action=roll_context,
                recent_events=recent_events,
            )

            if gm_content:
                gm_event = await event_service.create_gm_event(campaign_id, gm_content)
                result_data["gm_event"] = _serialize(gm_event)
        except Exception as e:
            logger.error(f"Failed to generate GM response for dice roll: {e}")

    return {
        "data": result_data,
        "requestId": "dice-roll",
    }


# ============================================================================
# V2 Streaming Endpoints (SSE)
# ============================================================================


@router.post("/v2/gm-response")
async def gm_response_stream(
    campaign_id: str,
    data: EventCreate,
    user: dict = Depends(get_current_user),
    event_service: EventService = Depends(get_event_service),
    campaign_service: CampaignService = Depends(get_campaign_service),
    gm_service: GMService = Depends(get_gm_service),
) -> StreamingResponse:
    """
    Submit a user action and get a streaming GM response via SSE.

    This endpoint streams the GM response as Server-Sent Events (SSE).
    Event format:
    - data: {"type": "chunk", "content": "..."}  - Text chunk
    - data: {"type": "done", "event_id": "..."}  - Completion with event ID
    - data: {"type": "error", "message": "..."}  - Error
    """
    # Verify user has access to the campaign
    campaign = await campaign_service.get_campaign(campaign_id, user["id"])

    # Create the user event first
    user_event = await event_service.create_event(campaign_id, user["id"], data)

    async def generate():
        try:
            # Get recent events for context
            recent_events = await event_service.get_recent_events(campaign_id, limit=10)

            full_content = ""

            async for chunk in gm_service.generate_response_stream(
                campaign_context=campaign,
                character_info=None,
                user_action=data.content,
                recent_events=recent_events,
            ):
                if chunk["type"] == "chunk":
                    full_content += chunk.get("content", "")
                    yield f"data: {json.dumps(chunk)}\n\n"
                elif chunk["type"] == "done":
                    full_content = chunk.get("full_content", full_content)
                    # Save the GM event
                    if full_content:
                        gm_event = await event_service.create_gm_event(
                            campaign_id, full_content
                        )
                        yield f"data: {json.dumps({'type': 'done', 'event_id': str(gm_event['id'])})}\n\n"
                    else:
                        yield f"data: {json.dumps({'type': 'done', 'event_id': None})}\n\n"
                elif chunk["type"] == "error":
                    yield f"data: {json.dumps(chunk)}\n\n"

        except Exception as e:
            logger.error(f"Error in GM response stream: {e}")
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.post("/v2/encounter-gm-response")
async def encounter_gm_response_stream(
    campaign_id: str,
    data: dict,
    user: dict = Depends(get_current_user),
    event_service: EventService = Depends(get_event_service),
    campaign_service: CampaignService = Depends(get_campaign_service),
    gm_service: GMService = Depends(get_gm_service),
) -> StreamingResponse:
    """
    Get a streaming GM response for encounter/combat actions via SSE.

    This endpoint is specifically for combat scenarios and includes
    encounter context in the prompt.

    Request body should include:
    - action: The combat action description
    - encounter_context: Current encounter state (optional)
    - actor_name: Name of the acting character/monster
    """
    # Verify user has access to the campaign
    campaign = await campaign_service.get_campaign(campaign_id, user["id"])

    action = data.get("action", "")
    encounter_context = data.get("encounter_context", "")
    actor_name = data.get("actor_name", "Unknown")

    # Build combat-specific prompt
    combat_action = f"[COMBAT] {actor_name}: {action}"
    if encounter_context:
        combat_action = f"{encounter_context}\n\n{combat_action}"

    async def generate():
        try:
            # Get recent events for context
            recent_events = await event_service.get_recent_events(campaign_id, limit=10)

            full_content = ""

            async for chunk in gm_service.generate_response_stream(
                campaign_context=campaign,
                character_info=None,
                user_action=combat_action,
                recent_events=recent_events,
            ):
                if chunk["type"] == "chunk":
                    full_content += chunk.get("content", "")
                    yield f"data: {json.dumps(chunk)}\n\n"
                elif chunk["type"] == "done":
                    full_content = chunk.get("full_content", full_content)
                    # Save the GM event
                    if full_content:
                        gm_event = await event_service.create_gm_event(
                            campaign_id, full_content
                        )
                        yield f"data: {json.dumps({'type': 'done', 'event_id': str(gm_event['id'])})}\n\n"
                    else:
                        yield f"data: {json.dumps({'type': 'done', 'event_id': None})}\n\n"
                elif chunk["type"] == "error":
                    yield f"data: {json.dumps(chunk)}\n\n"

        except Exception as e:
            logger.error(f"Error in encounter GM response stream: {e}")
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
