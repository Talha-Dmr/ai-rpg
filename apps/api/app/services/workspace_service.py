"""Workspace service for business logic."""

import uuid
from typing import Any

from supabase import Client

from app.core.database import get_supabase_client
from app.core.exceptions import ConflictError, ForbiddenError, NotFoundError
from app.models.workspace import (
    WorkspaceCreate,
    WorkspaceInvite,
    WorkspaceUpdate,
)


class WorkspaceService:
    """Service for workspace operations."""

    def __init__(self, client: Client | None = None) -> None:
        self.client = client or get_supabase_client()

    async def list_workspaces(self, user_id: str) -> list[dict[str, Any]]:
        """List all workspaces the user is a member of."""
        response = self.client.table("workspace_members").select(
            "role, joined_at, workspaces(*)"
        ).eq("user_id", user_id).execute()

        workspaces = []
        for item in response.data or []:
            workspace = item.get("workspaces", {})
            workspace["role"] = item.get("role")
            workspace["joined_at"] = item.get("joined_at")
            workspaces.append(workspace)

        return workspaces

    async def get_workspace(
        self, workspace_id: str, user_id: str
    ) -> dict[str, Any]:
        """Get a workspace by ID."""
        # Check membership first
        member_response = self.client.table("workspace_members").select(
            "role"
        ).eq("workspace_id", workspace_id).eq("user_id", user_id).execute()

        if not member_response.data:
            raise NotFoundError("Workspace not found")

        response = self.client.table("workspaces").select("*").eq(
            "id", workspace_id
        ).single().execute()

        if not response.data:
            raise NotFoundError("Workspace not found")

        result = response.data
        result["role"] = member_response.data[0]["role"]
        return result

    async def create_workspace(
        self, user_id: str, data: WorkspaceCreate
    ) -> dict[str, Any]:
        """Create a new workspace."""
        # Check if slug already exists
        existing = self.client.table("workspaces").select("id").eq(
            "slug", data.slug
        ).execute()

        if existing.data:
            raise ConflictError("Workspace with this slug already exists")

        # Create workspace
        workspace_response = self.client.table("workspaces").insert({
            "name": data.name,
            "slug": data.slug,
            "plan": "free",
        }).execute()

        if not workspace_response.data:
            raise Exception("Failed to create workspace")

        workspace = workspace_response.data[0]

        # Add creator as owner
        self.client.table("workspace_members").insert({
            "workspace_id": workspace["id"],
            "user_id": user_id,
            "role": "owner",
        }).execute()

        workspace["role"] = "owner"
        return workspace

    async def update_workspace(
        self, workspace_id: str, user_id: str, data: WorkspaceUpdate
    ) -> dict[str, Any]:
        """Update a workspace."""
        # Check if user is owner
        member_response = self.client.table("workspace_members").select(
            "role"
        ).eq("workspace_id", workspace_id).eq("user_id", user_id).single().execute()

        if not member_response.data or member_response.data["role"] != "owner":
            raise ForbiddenError("Only workspace owners can update settings")

        update_data = {k: v for k, v in data.model_dump().items() if v is not None}
        if not update_data:
            return await self.get_workspace(workspace_id, user_id)

        response = self.client.table("workspaces").update(update_data).eq(
            "id", workspace_id
        ).execute()

        if not response.data:
            raise NotFoundError("Workspace not found")

        result = response.data[0]
        result["role"] = member_response.data["role"]
        return result

    async def delete_workspace(self, workspace_id: str, user_id: str) -> None:
        """Delete a workspace."""
        # Check if user is owner
        member_response = self.client.table("workspace_members").select(
            "role"
        ).eq("workspace_id", workspace_id).eq("user_id", user_id).single().execute()

        if not member_response.data or member_response.data["role"] != "owner":
            raise ForbiddenError("Only workspace owners can delete workspaces")

        self.client.table("workspaces").delete().eq("id", workspace_id).execute()

    async def list_members(
        self, workspace_id: str, user_id: str
    ) -> list[dict[str, Any]]:
        """List workspace members."""
        # Check membership
        member_check = self.client.table("workspace_members").select(
            "role"
        ).eq("workspace_id", workspace_id).eq("user_id", user_id).execute()

        if not member_check.data:
            raise NotFoundError("Workspace not found")

        response = self.client.table("workspace_members").select(
            "user_id, role, joined_at, invited_by"
        ).eq("workspace_id", workspace_id).execute()

        return response.data or []

    async def invite_member(
        self, workspace_id: str, user_id: str, data: WorkspaceInvite
    ) -> dict[str, Any]:
        """Invite a member to workspace."""
        # Check if user is admin or owner
        member_response = self.client.table("workspace_members").select(
            "role"
        ).eq("workspace_id", workspace_id).eq("user_id", user_id).single().execute()

        if not member_response.data or member_response.data["role"] not in (
            "owner",
            "admin",
        ):
            raise ForbiddenError("Only admins can invite members")

        # Find user by email
        # Note: This requires service role access to auth.users
        # In production, use Supabase Admin API or a stored procedure
        # For now, we'll return a placeholder
        raise NotImplementedError(
            "Member invitation requires Supabase Admin API integration"
        )

    async def remove_member(
        self, workspace_id: str, user_id: str, member_user_id: str
    ) -> None:
        """Remove a member from workspace."""
        # Check if requester is admin or removing self
        member_response = self.client.table("workspace_members").select(
            "role"
        ).eq("workspace_id", workspace_id).eq("user_id", user_id).single().execute()

        is_self = user_id == member_user_id
        is_admin = member_response.data and member_response.data["role"] in (
            "owner",
            "admin",
        )

        if not is_self and not is_admin:
            raise ForbiddenError("You don't have permission to remove this member")

        # Can't remove the last owner
        if not is_self:
            target_member = self.client.table("workspace_members").select(
                "role"
            ).eq("workspace_id", workspace_id).eq(
                "user_id", member_user_id
            ).single().execute()

            if target_member.data and target_member.data["role"] == "owner":
                owners = self.client.table("workspace_members").select(
                    "id"
                ).eq("workspace_id", workspace_id).eq("role", "owner").execute()

                if len(owners.data or []) <= 1:
                    raise ForbiddenError("Cannot remove the last owner")

        self.client.table("workspace_members").delete().eq(
            "workspace_id", workspace_id
        ).eq("user_id", member_user_id).execute()


# Service instance
_workspace_service: WorkspaceService | None = None


def get_workspace_service() -> WorkspaceService:
    """Get workspace service instance."""
    global _workspace_service
    if _workspace_service is None:
        _workspace_service = WorkspaceService()
    return _workspace_service
