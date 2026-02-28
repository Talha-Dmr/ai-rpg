"""Encounter service for turn-based combat operations."""

import json
import logging
from typing import Any
from uuid import UUID

from supabase import Client

from app.core.config import get_settings
from app.core.database import get_supabase_client
from app.core.exceptions import ConflictError, NotFoundError, ValidationError
from app.models.encounter import (
    Combatant,
    CombatantStatus,
    CombatantType,
    EncounterResponse,
    EncounterStartResult,
    EncounterState,
    NPCTurnResult,
)
from app.services.dice_service import RollMode, RollType, get_dice_service
from app.services.gm_service import get_gm_service

logger = logging.getLogger(__name__)
settings = get_settings()

# Dev user ID that bypasses membership checks
DEV_USER_ID = "00000000-0000-0000-0000-000000000001"


def _json_serialize(obj: Any) -> Any:
    """Custom JSON serializer that handles UUIDs."""
    if isinstance(obj, UUID):
        return str(obj)
    raise TypeError(f"Object of type {type(obj).__name__} is not JSON serializable")


class EncounterService:
    """Service for encounter operations."""

    def __init__(self, client: Client | None = None) -> None:
        self.client = client or get_supabase_client()
        self.dice_service = get_dice_service()
        self.gm_service = get_gm_service()

    def _is_dev_user(self, user_id: str) -> bool:
        """Check if user is a dev user (bypasses membership checks)."""
        return settings.debug and user_id == DEV_USER_ID

    def _get_combatant_status(self, hp: int, max_hp: int) -> CombatantStatus:
        """Determine combatant status based on HP percentage."""
        if hp <= 0:
            return CombatantStatus.DEAD
        hp_percent = (hp / max_hp) * 100
        if hp_percent <= 25:
            return CombatantStatus.CRITICAL
        if hp_percent <= 50:
            return CombatantStatus.BLOODIED
        if hp_percent <= 75:
            return CombatantStatus.MINOR_INJURIES
        return CombatantStatus.UNSCATHED

    def _calculate_initiative(self, dex_modifier: int) -> int:
        """Roll initiative: d20 + DEX modifier."""
        result = self.dice_service.roll_d20(
            modifier=dex_modifier,
            mode=RollMode.NORMAL,
            roll_type=RollType.CUSTOM,
            description="Initiative roll",
        )
        return result.total

    async def start_encounter(
        self,
        campaign_id: str,
        user_id: str,
        request_id: str,
        event_choice_roll_id: str | None = None,
        is_multiplayer: bool = False,
        custom_combatants: list[Combatant] | None = None,
    ) -> EncounterStartResult:
        """Start a new encounter with initiative rolls."""
        # Verify campaign access
        campaign = (
            self.client.table("campaigns")
            .select("id, name, description, settings, world_id")
            .eq("id", campaign_id)
            .single()
            .execute()
        )

        if not campaign.data:
            raise NotFoundError("Campaign not found")

        # Check for existing active encounter
        existing = (
            self.client.table("encounters")
            .select("id, state")
            .eq("campaign_id", campaign_id)
            .execute()
        )

        if existing.data:
            # Check if there's an active encounter
            active = [e for e in existing.data if e.get("state") == EncounterState.ACTIVE.value]
            if active:
                raise ValidationError("An active encounter already exists for this campaign")

            # Delete completed encounters to allow new ones
            for e in existing.data:
                self.client.table("encounters").delete().eq("id", e["id"]).execute()

        # Get player characters in the campaign
        characters = (
            self.client.table("characters")
            .select("*")
            .eq("campaign_id", campaign_id)
            .execute()
        )

        combatants: list[Combatant] = []
        initiative_rolls: list[dict[str, Any]] = []

        if custom_combatants:
            # Use provided combatants (for testing/custom encounters)
            combatants = custom_combatants
        else:
            # Create combatants from player characters
            for char in characters.data or []:
                stats = char.get("stats", {})
                dex_modifier = (stats.get("dex", 10) - 10) // 2
                initiative = self._calculate_initiative(dex_modifier)

                combatant = Combatant(
                    id=str(char["id"]),
                    name=char["name"],
                    type=CombatantType.PLAYER,
                    initiative=initiative,
                    hp=char.get("hp", 10),
                    max_hp=char.get("max_hp", 10),
                    ac=char.get("ac", 10),
                    is_player=True,
                    status=self._get_combatant_status(
                        char.get("hp", 10), char.get("max_hp", 10)
                    ),
                    entity_id=char["id"],
                    avatar_url=char.get("avatar_url"),
                )
                combatants.append(combatant)

                initiative_rolls.append(
                    {
                        "combatant_id": combatant.id,
                        "combatant_name": combatant.name,
                        "initiative": initiative,
                        "dex_modifier": dex_modifier,
                    }
                )

        # Sort by initiative (descending), then by DEX for ties
        combatants.sort(key=lambda c: (c.initiative, c.max_hp), reverse=True)

        # Create turn order (list of combatant IDs in initiative order)
        turn_order = [c.id for c in combatants]

        # Convert combatants to dict for storage
        combatants_data = [c.model_dump() for c in combatants]

        # Create the encounter
        encounter_data = {
            "campaign_id": str(campaign_id),
            "state": EncounterState.ACTIVE.value,
            "round": 1,
            "current_turn_index": 0,
            "combatants": combatants_data,
            "turn_order": turn_order,
        }

        # Convert UUIDs to strings for JSON serialization
        encounter_data = json.loads(json.dumps(encounter_data, default=_json_serialize))

        response = (
            self.client.table("encounters")
            .insert(encounter_data)
            .execute()
        )

        if not response.data:
            raise Exception("Failed to create encounter")

        encounter = response.data[0]

        return EncounterStartResult(
            encounter=EncounterResponse(**encounter),
            initiative_rolls=initiative_rolls,
        )

    async def get_active_encounter(
        self, campaign_id: str, user_id: str
    ) -> EncounterResponse | None:
        """Get the active encounter for a campaign."""
        response = (
            self.client.table("encounters")
            .select("*")
            .eq("campaign_id", campaign_id)
            .eq("state", EncounterState.ACTIVE.value)
            .execute()
        )

        if not response.data or len(response.data) == 0:
            return None

        return EncounterResponse(**response.data[0])

    async def end_player_turn(
        self,
        campaign_id: str,
        user_id: str,
        request_id: str,
        entity_id: str,
        current_turn_entity_id: str,
    ) -> EncounterResponse:
        """End the current player's turn and advance to the next combatant."""
        encounter = await self.get_active_encounter(campaign_id, user_id)
        if not encounter:
            raise NotFoundError("No active encounter found")

        # Verify it's the correct entity's turn
        if (
            encounter.current_turn_index < len(encounter.turn_order)
            and encounter.turn_order[encounter.current_turn_index] != current_turn_entity_id
        ):
            raise ValidationError("It is not this entity's turn")

        # Verify entity_id matches
        if entity_id != current_turn_entity_id:
            raise ValidationError("Entity ID mismatch")

        return await self._advance_turn(campaign_id, encounter)

    async def run_npc_turn(
        self,
        campaign_id: str,
        user_id: str,
        request_id: str,
        is_multiplayer: bool,
        current_turn_entity_id: str,
    ) -> NPCTurnResult:
        """Run an NPC's turn using GM AI."""
        encounter = await self.get_active_encounter(campaign_id, user_id)
        if not encounter:
            raise NotFoundError("No active encounter found")

        # Verify it's an NPC's turn
        if (
            encounter.current_turn_index >= len(encounter.turn_order)
            or encounter.turn_order[encounter.current_turn_index] != current_turn_entity_id
        ):
            raise ValidationError("It is not this entity's turn")

        # Find the NPC combatant
        current_combatant = None
        for c in encounter.combatants:
            if c.get("id") == current_turn_entity_id:
                current_combatant = c
                break

        if not current_combatant:
            raise NotFoundError("Combatant not found")

        if current_combatant.get("is_player"):
            raise ValidationError("Cannot run player turn as NPC")

        # Generate NPC action using GM service
        action_description = await self._generate_npc_action(
            campaign_id, encounter, current_combatant
        )

        # Advance the turn
        updated_encounter = await self._advance_turn(campaign_id, encounter)

        return NPCTurnResult(
            encounter=updated_encounter,
            action_description=action_description,
        )

    async def _generate_npc_action(
        self,
        campaign_id: str,
        encounter: EncounterResponse,
        npc_combatant: dict[str, Any],
    ) -> str:
        """Generate an NPC action using the GM service."""
        # Get campaign context
        campaign = (
            self.client.table("campaigns")
            .select("name, description, settings")
            .eq("id", campaign_id)
            .single()
            .execute()
        )

        campaign_context = campaign.data or {}

        # Build combat state description
        combat_state = self._build_combat_state_description(encounter, npc_combatant)

        # Generate action
        action = await self.gm_service.generate_response(
            campaign_context=campaign_context,
            character_info=npc_combatant,
            user_action=f"[NPC TURN] {npc_combatant.get('name', 'Unknown NPC')} is taking their turn.\n\nCurrent combat state:\n{combat_state}\n\nDescribe what this NPC does on their turn. Be brief and action-focused.",
            recent_events=[],
        )

        return action or f"{npc_combatant.get('name', 'The NPC')} takes an action."

    def _build_combat_state_description(
        self, encounter: EncounterResponse, current_npc: dict[str, Any]
    ) -> str:
        """Build a description of the current combat state."""
        lines = [f"Round {encounter.round}", ""]

        for c in encounter.combatants:
            status = c.get("status", "unknown")
            hp = c.get("hp", 0)
            max_hp = c.get("max_hp", 0)
            name = c.get("name", "Unknown")
            is_current = c.get("id") == current_npc.get("id")

            prefix = ">>> " if is_current else "    "
            lines.append(f"{prefix}{name}: {hp}/{max_hp} HP ({status})")

        return "\n".join(lines)

    async def _advance_turn(
        self, campaign_id: str, encounter: EncounterResponse
    ) -> EncounterResponse:
        """Advance to the next combatant's turn."""
        new_turn_index = encounter.current_turn_index + 1
        new_round = encounter.round

        # Check if we need to start a new round
        if new_turn_index >= len(encounter.turn_order):
            new_turn_index = 0
            new_round += 1

        # Skip dead combatants
        max_iterations = len(encounter.turn_order) + 1
        iterations = 0
        while iterations < max_iterations:
            if new_turn_index >= len(encounter.turn_order):
                new_turn_index = 0
                new_round += 1

            current_id = encounter.turn_order[new_turn_index]
            current_combatant = None
            for c in encounter.combatants:
                if c.get("id") == current_id:
                    current_combatant = c
                    break

            if current_combatant and current_combatant.get("hp", 0) > 0:
                break

            new_turn_index += 1
            iterations += 1

        # Update the encounter
        response = (
            self.client.table("encounters")
            .update(
                {
                    "current_turn_index": new_turn_index,
                    "round": new_round,
                }
            )
            .eq("campaign_id", campaign_id)
            .eq("id", str(encounter.id))
            .execute()
        )

        if not response.data:
            raise NotFoundError("Failed to update encounter")

        return EncounterResponse(**response.data[0])

    async def apply_damage(
        self,
        campaign_id: str,
        user_id: str,
        combatant_id: str,
        damage: int,
        damage_type: str | None = None,
    ) -> EncounterResponse:
        """Apply damage to a combatant."""
        encounter = await self.get_active_encounter(campaign_id, user_id)
        if not encounter:
            raise NotFoundError("No active encounter found")

        # Find and update the combatant
        combatants = encounter.combatants.copy()
        found = False

        for i, c in enumerate(combatants):
            if c.get("id") == combatant_id:
                new_hp = max(0, c.get("hp", 0) - damage)
                c["hp"] = new_hp
                c["status"] = self._get_combatant_status(
                    new_hp, c.get("max_hp", 10)
                ).value
                combatants[i] = c
                found = True
                break

        if not found:
            raise NotFoundError("Combatant not found in encounter")

        # Update the encounter
        response = (
            self.client.table("encounters")
            .update({"combatants": combatants})
            .eq("campaign_id", campaign_id)
            .eq("id", str(encounter.id))
            .execute()
        )

        if not response.data:
            raise NotFoundError("Failed to update encounter")

        return EncounterResponse(**response.data[0])

    async def heal(
        self,
        campaign_id: str,
        user_id: str,
        combatant_id: str,
        amount: int,
    ) -> EncounterResponse:
        """Heal a combatant."""
        encounter = await self.get_active_encounter(campaign_id, user_id)
        if not encounter:
            raise NotFoundError("No active encounter found")

        # Find and update the combatant
        combatants = encounter.combatants.copy()
        found = False

        for i, c in enumerate(combatants):
            if c.get("id") == combatant_id:
                new_hp = min(c.get("max_hp", 10), c.get("hp", 0) + amount)
                c["hp"] = new_hp
                c["status"] = self._get_combatant_status(
                    new_hp, c.get("max_hp", 10)
                ).value
                combatants[i] = c
                found = True
                break

        if not found:
            raise NotFoundError("Combatant not found in encounter")

        # Update the encounter
        response = (
            self.client.table("encounters")
            .update({"combatants": combatants})
            .eq("campaign_id", campaign_id)
            .eq("id", str(encounter.id))
            .execute()
        )

        if not response.data:
            raise NotFoundError("Failed to update encounter")

        return EncounterResponse(**response.data[0])

    async def end_encounter(
        self, campaign_id: str, user_id: str
    ) -> EncounterResponse:
        """End the active encounter."""
        encounter = await self.get_active_encounter(campaign_id, user_id)
        if not encounter:
            raise NotFoundError("No active encounter found")

        response = (
            self.client.table("encounters")
            .update({"state": EncounterState.COMPLETED.value})
            .eq("campaign_id", campaign_id)
            .eq("id", str(encounter.id))
            .execute()
        )

        if not response.data:
            raise NotFoundError("Failed to end encounter")

        return EncounterResponse(**response.data[0])

    async def add_combatant(
        self,
        campaign_id: str,
        user_id: str,
        combatant: Combatant,
    ) -> EncounterResponse:
        """Add a new combatant to an active encounter."""
        encounter = await self.get_active_encounter(campaign_id, user_id)
        if not encounter:
            raise NotFoundError("No active encounter found")

        # Add to combatants list
        combatants = encounter.combatants.copy()
        combatants.append(combatant.model_dump())

        # Insert into turn order based on initiative
        turn_order = encounter.turn_order.copy()
        inserted = False
        for i, cid in enumerate(turn_order):
            existing = next((c for c in combatants if c.get("id") == cid), None)
            if existing and existing.get("initiative", 0) < combatant.initiative:
                turn_order.insert(i, combatant.id)
                inserted = True
                break

        if not inserted:
            turn_order.append(combatant.id)

        # Update the encounter
        response = (
            self.client.table("encounters")
            .update(
                {
                    "combatants": combatants,
                    "turn_order": turn_order,
                }
            )
            .eq("campaign_id", campaign_id)
            .eq("id", str(encounter.id))
            .execute()
        )

        if not response.data:
            raise NotFoundError("Failed to add combatant")

        return EncounterResponse(**response.data[0])

    async def remove_combatant(
        self,
        campaign_id: str,
        user_id: str,
        combatant_id: str,
    ) -> EncounterResponse:
        """Remove a combatant from an active encounter."""
        encounter = await self.get_active_encounter(campaign_id, user_id)
        if not encounter:
            raise NotFoundError("No active encounter found")

        # Remove from combatants list
        combatants = [c for c in encounter.combatants if c.get("id") != combatant_id]

        # Remove from turn order
        turn_order = [tid for tid in encounter.turn_order if tid != combatant_id]

        # Adjust current turn index if needed
        current_turn_index = encounter.current_turn_index
        if encounter.turn_order and current_turn_index < len(encounter.turn_order):
            current_id = encounter.turn_order[current_turn_index]
            if current_id == combatant_id:
                # Move to next combatant
                current_turn_index = min(current_turn_index, len(turn_order) - 1)
            else:
                # Recalculate index
                try:
                    current_turn_index = turn_order.index(current_id)
                except ValueError:
                    current_turn_index = 0

        # Update the encounter
        response = (
            self.client.table("encounters")
            .update(
                {
                    "combatants": combatants,
                    "turn_order": turn_order,
                    "current_turn_index": max(0, current_turn_index),
                }
            )
            .eq("campaign_id", campaign_id)
            .eq("id", str(encounter.id))
            .execute()
        )

        if not response.data:
            raise NotFoundError("Failed to remove combatant")

        return EncounterResponse(**response.data[0])


# Service instance
_encounter_service: EncounterService | None = None


def get_encounter_service() -> EncounterService:
    """Get encounter service instance."""
    global _encounter_service
    if _encounter_service is None:
        _encounter_service = EncounterService()
    return _encounter_service
