"""Workspace API router."""

from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import get_current_user
from app.models.common import PaginatedResponse, PaginationMeta, SuccessResponse
from app.models.workspace import (
    WorkspaceCreate,
    WorkspaceInvite,
    WorkspaceListResponse,
    WorkspaceResponse,
    WorkspaceUpdate,
)
from app.services.workspace_service import WorkspaceService, get_workspace_service

router = APIRouter(prefix="/workspaces", tags=["Workspaces"])


def _serialize_workspace(ws: dict[str, Any]) -> dict[str, Any]:
    """Serialize workspace for response."""
    # Convert UUIDs to strings
    result = {}
    for k, v in ws.items():
        if hasattr(v, "hex"):
            result[k] = str(v)
        else:
            result[k] = v
    return result


@router.get("", response_model=dict)
async def list_workspaces(
    user: dict = Depends(get_current_user),
    service: WorkspaceService = Depends(get_workspace_service),
) -> dict[str, Any]:
    """List all workspaces the authenticated user is a member of."""
    workspaces = await service.list_workspaces(user["id"])
    return {
        "data": [_serialize_workspace(ws) for ws in workspaces],
        "requestId": "list-workspaces",
    }


@router.post("", response_model=dict, status_code=status.HTTP_201_CREATED)
async def create_workspace(
    data: WorkspaceCreate,
    user: dict = Depends(get_current_user),
    service: WorkspaceService = Depends(get_workspace_service),
) -> dict[str, Any]:
    """Create a new workspace."""
    workspace = await service.create_workspace(user["id"], data)
    return {
        "data": _serialize_workspace(workspace),
        "requestId": "create-workspace",
    }


@router.get("/{workspace_id}", response_model=dict)
async def get_workspace(
    workspace_id: str,
    user: dict = Depends(get_current_user),
    service: WorkspaceService = Depends(get_workspace_service),
) -> dict[str, Any]:
    """Get a workspace by ID."""
    workspace = await service.get_workspace(workspace_id, user["id"])
    return {
        "data": _serialize_workspace(workspace),
        "requestId": "get-workspace",
    }


@router.patch("/{workspace_id}", response_model=dict)
async def update_workspace(
    workspace_id: str,
    data: WorkspaceUpdate,
    user: dict = Depends(get_current_user),
    service: WorkspaceService = Depends(get_workspace_service),
) -> dict[str, Any]:
    """Update a workspace."""
    workspace = await service.update_workspace(workspace_id, user["id"], data)
    return {
        "data": _serialize_workspace(workspace),
        "requestId": "update-workspace",
    }


@router.delete("/{workspace_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_workspace(
    workspace_id: str,
    user: dict = Depends(get_current_user),
    service: WorkspaceService = Depends(get_workspace_service),
) -> None:
    """Delete a workspace."""
    await service.delete_workspace(workspace_id, user["id"])


@router.get("/{workspace_id}/members", response_model=dict)
async def list_members(
    workspace_id: str,
    user: dict = Depends(get_current_user),
    service: WorkspaceService = Depends(get_workspace_service),
) -> dict[str, Any]:
    """List workspace members."""
    members = await service.list_members(workspace_id, user["id"])
    return {
        "data": [_serialize_workspace(m) for m in members],
        "requestId": "list-members",
    }


@router.post("/{workspace_id}/members/invite", response_model=dict)
async def invite_member(
    workspace_id: str,
    data: WorkspaceInvite,
    user: dict = Depends(get_current_user),
    service: WorkspaceService = Depends(get_workspace_service),
) -> dict[str, Any]:
    """Invite a member to the workspace."""
    try:
        result = await service.invite_member(workspace_id, user["id"], data)
        return {"data": result, "requestId": "invite-member"}
    except NotImplementedError as e:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail=str(e),
        )


@router.delete("/{workspace_id}/members/{member_user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_member(
    workspace_id: str,
    member_user_id: str,
    user: dict = Depends(get_current_user),
    service: WorkspaceService = Depends(get_workspace_service),
) -> None:
    """Remove a member from the workspace."""
    await service.remove_member(workspace_id, user["id"], member_user_id)
