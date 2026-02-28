"""Profile and notifications API router."""

from typing import Any

from fastapi import APIRouter, Depends, Query

from app.core.security import get_current_user
from app.models.profile import MarkReadRequest, ProfileUpdate
from app.services.profile_service import ProfileService, get_profile_service

router = APIRouter(tags=["Profile & Notifications"])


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
# Profile Endpoints
# ============================================================================


@router.get("/profile", response_model=dict)
async def get_profile(
    user: dict = Depends(get_current_user),
    service: ProfileService = Depends(get_profile_service),
) -> dict[str, Any]:
    """Get the current user's profile."""
    profile = await service.get_profile(user["id"])
    return {
        "data": _serialize(profile),
        "requestId": "get-profile",
    }


@router.patch("/profile", response_model=dict)
async def update_profile(
    data: ProfileUpdate,
    user: dict = Depends(get_current_user),
    service: ProfileService = Depends(get_profile_service),
) -> dict[str, Any]:
    """Update the current user's profile."""
    profile = await service.update_profile(user["id"], data)
    return {
        "data": _serialize(profile),
        "requestId": "update-profile",
    }


# ============================================================================
# Notification Endpoints
# ============================================================================


@router.get("/notifications", response_model=dict)
async def list_notifications(
    unread_only: bool = Query(False, description="Only return unread notifications"),
    limit: int = Query(50, ge=1, le=100, description="Max notifications to return"),
    user: dict = Depends(get_current_user),
    service: ProfileService = Depends(get_profile_service),
) -> dict[str, Any]:
    """List notifications for the current user."""
    result = await service.list_notifications(user["id"], unread_only, limit)
    return {
        "data": {
            "notifications": [_serialize(n) for n in result["notifications"]],
            "unread_count": result["unread_count"],
        },
        "requestId": "list-notifications",
    }


@router.get("/notifications/unread-count", response_model=dict)
async def get_unread_count(
    user: dict = Depends(get_current_user),
    service: ProfileService = Depends(get_profile_service),
) -> dict[str, Any]:
    """Get the count of unread notifications."""
    count = await service.get_unread_count(user["id"])
    return {
        "data": {"unread_count": count},
        "requestId": "unread-count",
    }


@router.post("/notifications/{notification_id}/read", response_model=dict)
async def mark_notification_read(
    notification_id: str,
    user: dict = Depends(get_current_user),
    service: ProfileService = Depends(get_profile_service),
) -> dict[str, Any]:
    """Mark a notification as read."""
    notification = await service.mark_notification_read(user["id"], notification_id)
    return {
        "data": _serialize(notification),
        "requestId": "mark-read",
    }


@router.post("/notifications/read-all", response_model=dict)
async def mark_all_notifications_read(
    user: dict = Depends(get_current_user),
    service: ProfileService = Depends(get_profile_service),
) -> dict[str, Any]:
    """Mark all notifications as read."""
    count = await service.mark_all_read(user["id"])
    return {
        "data": {"marked_read": count},
        "requestId": "mark-all-read",
    }


@router.delete("/notifications/{notification_id}", status_code=204)
async def delete_notification(
    notification_id: str,
    user: dict = Depends(get_current_user),
    service: ProfileService = Depends(get_profile_service),
) -> None:
    """Delete a notification."""
    await service.delete_notification(user["id"], notification_id)
