"""Campaign service for business logic."""

from typing import Any

from supabase import Client

from app.core.database import get_supabase_client
from app.core.exceptions import ForbiddenError, NotFoundError, ValidationError
from app.models.campaign import CampaignCreate, CampaignUpdate


class CampaignService:
    """Service for campaign operations."""

    def __init__(self, client: Client | None = None) -> None:
        self.client = client or get_supabase_client()

    async def list_campaigns(
        self, workspace_id: str, user_id: str, status: str | None = None
    ) -> list[dict[str, Any]]:
        """List all campaigns in a workspace."""
        query = self.client.table("campaigns").select("*").eq(
            "workspace_id", workspace_id
        )

        if status:
            query = query.eq("status", status)

        response = query.order("created_at", desc=True).execute()
        return response.data or []

    async def get_campaign(
        self, campaign_id: str, user_id: str
    ) -> dict[str, Any]:
        """Get a campaign by ID."""
        response = self.client.table("campaigns").select(
            "*, workspaces(id, name)"
        ).eq("id", campaign_id).single().execute()

        if not response.data:
            raise NotFoundError("Campaign not found")

        return response.data

    async def create_campaign(
        self, user_id: str, data: CampaignCreate
    ) -> dict[str, Any]:
        """Create a new campaign."""
        # Check workspace membership
        member = self.client.table("workspace_members").select("role").eq(
            "workspace_id", str(data.workspace_id)
        ).eq("user_id", user_id).execute()

        if not member.data:
            raise ForbiddenError("You don't have access to this workspace")

        campaign_data = {
            "workspace_id": str(data.workspace_id),
            "name": data.name,
            "description": data.description,
            "created_by": user_id,
            "status": "draft",
        }

        if data.project_id:
            campaign_data["project_id"] = str(data.project_id)
        if data.world_id:
            campaign_data["world_id"] = str(data.world_id)

        response = self.client.table("campaigns").insert(campaign_data).execute()

        if not response.data:
            raise Exception("Failed to create campaign")

        return response.data[0]

    async def update_campaign(
        self, campaign_id: str, user_id: str, data: CampaignUpdate
    ) -> dict[str, Any]:
        """Update a campaign."""
        # Check membership via workspace
        campaign = self.client.table("campaigns").select(
            "workspace_id"
        ).eq("id", campaign_id).single().execute()

        if not campaign.data:
            raise NotFoundError("Campaign not found")

        member = self.client.table("workspace_members").select("role").eq(
            "workspace_id", campaign.data["workspace_id"]
        ).eq("user_id", user_id).execute()

        if not member.data:
            raise ForbiddenError("You don't have access to this campaign")

        update_data = {}
        if data.name is not None:
            update_data["name"] = data.name
        if data.description is not None:
            update_data["description"] = data.description
        if data.status is not None:
            update_data["status"] = data.status
        if data.world_id is not None:
            update_data["world_id"] = str(data.world_id)
        if data.settings is not None:
            update_data["settings"] = data.settings

        if not update_data:
            return await self.get_campaign(campaign_id, user_id)

        response = self.client.table("campaigns").update(update_data).eq(
            "id", campaign_id
        ).execute()

        if not response.data:
            raise NotFoundError("Campaign not found")

        return response.data[0]

    async def delete_campaign(self, campaign_id: str, user_id: str) -> None:
        """Delete a campaign."""
        # Check membership
        campaign = self.client.table("campaigns").select(
            "workspace_id, created_by"
        ).eq("id", campaign_id).single().execute()

        if not campaign.data:
            raise NotFoundError("Campaign not found")

        member = self.client.table("workspace_members").select("role").eq(
            "workspace_id", campaign.data["workspace_id"]
        ).eq("user_id", user_id).single().execute()

        is_owner = member.data and member.data["role"] == "owner"
        is_creator = campaign.data["created_by"] == user_id

        if not is_owner and not is_creator:
            raise ForbiddenError("You don't have permission to delete this campaign")

        self.client.table("campaigns").delete().eq("id", campaign_id).execute()


# Service instance
_campaign_service: CampaignService | None = None


def get_campaign_service() -> CampaignService:
    """Get campaign service instance."""
    global _campaign_service
    if _campaign_service is None:
        _campaign_service = CampaignService()
    return _campaign_service
