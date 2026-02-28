"""Party service for campaign membership and lobby management."""

import secrets
from typing import Any

from supabase import Client

from app.core.database import get_supabase_client
from app.core.exceptions import (
    ConflictError,
    ForbiddenError,
    NotFoundError,
    ValidationError,
)
from app.models.party import SelectCharacterRequest


class PartyService:
    """Service for party and lobby operations."""

    def __init__(self, client: Client | None = None) -> None:
        self.client = client or get_supabase_client()

    async def join_campaign(
        self, invite_code: str, user_id: str
    ) -> dict[str, Any]:
        """Join a campaign using an invite code."""
        # Find campaign by invite code
        campaign_response = (
            self.client.table("campaigns")
            .select("id, name, invite_code")
            .eq("invite_code", invite_code)
            .single()
            .execute()
        )

        if not campaign_response.data:
            raise NotFoundError("Invalid invite code")

        campaign = campaign_response.data

        # Check if already a member
        existing = (
            self.client.table("campaigns_profiles")
            .select("id, role")
            .eq("campaign_id", campaign["id"])
            .eq("user_id", user_id)
            .execute()
        )

        if existing.data:
            raise ConflictError("You are already a member of this campaign")

        # Add user as player
        profile_data = {
            "campaign_id": campaign["id"],
            "user_id": user_id,
            "role": "player",
        }

        response = (
            self.client.table("campaigns_profiles")
            .insert(profile_data)
            .execute()
        )

        if not response.data:
            raise Exception("Failed to join campaign")

        return {
            "campaign_id": campaign["id"],
            "campaign_name": campaign["name"],
            "role": "player",
            "invite_code": campaign["invite_code"],
        }

    async def leave_campaign(
        self, campaign_id: str, user_id: str
    ) -> None:
        """Leave a campaign."""
        # Get profile
        profile = (
            self.client.table("campaigns_profiles")
            .select("id, role")
            .eq("campaign_id", campaign_id)
            .eq("user_id", user_id)
            .single()
            .execute()
        )

        if not profile.data:
            raise NotFoundError("You are not a member of this campaign")

        # Check if user is the last host
        if profile.data["role"] == "host":
            hosts = (
                self.client.table("campaigns_profiles")
                .select("id")
                .eq("campaign_id", campaign_id)
                .eq("role", "host")
                .execute()
            )

            if len(hosts.data or []) <= 1:
                raise ValidationError(
                    "Cannot leave campaign: you are the last host. "
                    "Transfer host role or delete the campaign instead."
                )

        # Delete profile
        self.client.table("campaigns_profiles").delete().eq(
            "id", profile.data["id"]
        ).execute()

    async def kick_member(
        self, campaign_id: str, user_id: str, target_user_id: str
    ) -> dict[str, Any]:
        """Kick a member from the campaign (host/admin only)."""
        # Check if requester is host or admin
        requester = (
            self.client.table("campaigns_profiles")
            .select("role")
            .eq("campaign_id", campaign_id)
            .eq("user_id", user_id)
            .single()
            .execute()
        )

        if not requester.data or requester.data["role"] not in ("host", "admin"):
            raise ForbiddenError("Only hosts and admins can kick members")

        # Get target profile
        target = (
            self.client.table("campaigns_profiles")
            .select("id, role, user_id")
            .eq("campaign_id", campaign_id)
            .eq("user_id", target_user_id)
            .single()
            .execute()
        )

        if not target.data:
            raise NotFoundError("Member not found in this campaign")

        # Cannot kick another host
        if target.data["role"] == "host":
            raise ForbiddenError("Cannot kick a host from the campaign")

        # Delete target profile
        self.client.table("campaigns_profiles").delete().eq(
            "id", target.data["id"]
        ).execute()

        return {
            "kicked_user_id": target_user_id,
            "campaign_id": campaign_id,
            "message": "Member removed successfully",
        }

    async def select_character(
        self,
        campaign_id: str,
        user_id: str,
        data: SelectCharacterRequest,
    ) -> dict[str, Any]:
        """Select a character for the campaign."""
        # Get user's profile in campaign
        profile = (
            self.client.table("campaigns_profiles")
            .select("id")
            .eq("campaign_id", campaign_id)
            .eq("user_id", user_id)
            .single()
            .execute()
        )

        if not profile.data:
            raise NotFoundError("You are not a member of this campaign")

        # Verify character belongs to user
        character = (
            self.client.table("characters")
            .select("id, name, campaign_id")
            .eq("id", str(data.character_id))
            .eq("user_id", user_id)
            .single()
            .execute()
        )

        if not character.data:
            raise NotFoundError("Character not found or not owned by you")

        # Character should be for this campaign or reusable
        if (
            character.data.get("campaign_id")
            and character.data["campaign_id"] != campaign_id
        ):
            raise ValidationError(
                "This character belongs to a different campaign"
            )

        # Update profile with character
        response = (
            self.client.table("campaigns_profiles")
            .update({"character_id": str(data.character_id)})
            .eq("id", profile.data["id"])
            .execute()
        )

        return {
            "profile_id": profile.data["id"],
            "campaign_id": campaign_id,
            "character_id": str(data.character_id),
            "character_name": character.data["name"],
        }

    async def get_lobby(self, campaign_id: str) -> dict[str, Any]:
        """Get lobby information for a campaign."""
        # Get campaign info
        campaign = (
            self.client.table("campaigns")
            .select("id, name, description, status, invite_code, world_id")
            .eq("id", campaign_id)
            .single()
            .execute()
        )

        if not campaign.data:
            raise NotFoundError("Campaign not found")

        # Get all members with their characters
        members_response = (
            self.client.table("campaigns_profiles")
            .select(
                """
                id,
                user_id,
                role,
                joined_at,
                character:characters(
                    id,
                    name,
                    race,
                    class,
                    level,
                    avatar_url
                )
            """
            )
            .eq("campaign_id", campaign_id)
            .order("joined_at")
            .execute()
        )

        members = []
        for member in members_response.data or []:
            member_data = {
                "id": member["id"],
                "user_id": member["user_id"],
                "role": member["role"],
                "joined_at": member["joined_at"],
                "character": None,
            }

            if member.get("character"):
                char = member["character"]
                member_data["character"] = {
                    "id": char["id"],
                    "name": char["name"],
                    "race": char.get("race"),
                    "class_name": char.get("class"),
                    "level": char.get("level", 1),
                    "avatar_url": char.get("avatar_url"),
                }

            members.append(member_data)

        # Get all characters in campaign (for selection)
        characters_response = (
            self.client.table("characters")
            .select("id, name, race, class, level, avatar_url")
            .eq("campaign_id", campaign_id)
            .execute()
        )

        available_characters = []
        for char in characters_response.data or []:
            available_characters.append({
                "id": char["id"],
                "name": char["name"],
                "race": char.get("race"),
                "class_name": char.get("class"),
                "level": char.get("level", 1),
                "avatar_url": char.get("avatar_url"),
            })

        return {
            "campaign": campaign.data,
            "members": members,
            "available_characters": available_characters,
        }

    async def generate_invite_code(self, campaign_id: str, user_id: str) -> dict[str, Any]:
        """Generate a new invite code for the campaign."""
        # Check if user is host or admin
        profile = (
            self.client.table("campaigns_profiles")
            .select("role")
            .eq("campaign_id", campaign_id)
            .eq("user_id", user_id)
            .single()
            .execute()
        )

        if not profile.data or profile.data["role"] not in ("host", "admin"):
            raise ForbiddenError("Only hosts and admins can regenerate invite codes")

        # Generate new invite code
        new_code = secrets.token_hex(6)

        response = (
            self.client.table("campaigns")
            .update({"invite_code": new_code})
            .eq("id", campaign_id)
            .execute()
        )

        if not response.data:
            raise NotFoundError("Campaign not found")

        return {
            "campaign_id": campaign_id,
            "invite_code": new_code,
        }

    async def get_user_campaigns(self, user_id: str) -> list[dict[str, Any]]:
        """Get all campaigns a user is a member of."""
        response = (
            self.client.table("campaigns_profiles")
            .select(
                """
                role,
                joined_at,
                campaign:campaigns(
                    id,
                    name,
                    description,
                    status,
                    workspace_id,
                    invite_code
                )
            """
            )
            .eq("user_id", user_id)
            .order("joined_at", desc=True)
            .execute()
        )

        campaigns = []
        for item in response.data or []:
            if item.get("campaign"):
                campaign = item["campaign"].copy()
                campaign["role"] = item["role"]
                campaign["joined_at"] = item["joined_at"]
                campaigns.append(campaign)

        return campaigns

    async def update_member_role(
        self,
        campaign_id: str,
        user_id: str,
        target_user_id: str,
        new_role: str,
    ) -> dict[str, Any]:
        """Update a member's role (host only)."""
        # Check if requester is host
        requester = (
            self.client.table("campaigns_profiles")
            .select("role")
            .eq("campaign_id", campaign_id)
            .eq("user_id", user_id)
            .single()
            .execute()
        )

        if not requester.data or requester.data["role"] != "host":
            raise ForbiddenError("Only hosts can update member roles")

        # Get target profile
        target = (
            self.client.table("campaigns_profiles")
            .select("id, role")
            .eq("campaign_id", campaign_id)
            .eq("user_id", target_user_id)
            .single()
            .execute()
        )

        if not target.data:
            raise NotFoundError("Member not found")

        # Cannot change another host's role
        if target.data["role"] == "host":
            raise ForbiddenError("Cannot change another host's role")

        # Update role
        response = (
            self.client.table("campaigns_profiles")
            .update({"role": new_role})
            .eq("id", target.data["id"])
            .execute()
        )

        return {
            "user_id": target_user_id,
            "campaign_id": campaign_id,
            "new_role": new_role,
        }


# Service instance
_party_service: PartyService | None = None


def get_party_service() -> PartyService:
    """Get party service instance."""
    global _party_service
    if _party_service is None:
        _party_service = PartyService()
    return _party_service
