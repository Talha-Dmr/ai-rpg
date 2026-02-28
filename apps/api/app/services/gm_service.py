"""GM (Game Master) service using Gemini AI."""

import json
import logging
from typing import Any, AsyncGenerator

from app.core.config import get_settings

logger = logging.getLogger(__name__)

# Lazy import to avoid startup errors if API key is missing
_genai = None


def _get_genai():
    """Lazy load google.generativeai."""
    global _genai
    if _genai is None:
        import google.generativeai as genai

        _genai = genai
    return _genai


class GMService:
    """Service for generating GM responses using Gemini AI."""

    def __init__(self, api_key: str | None = None) -> None:
        settings = get_settings()
        self.api_key = api_key or settings.gemini_api_key
        self._model = None

        if not self.api_key:
            logger.warning(
                "GEMINI_API_KEY not configured. GM responses will be disabled."
            )

    def _get_model(self):
        """Get or create the Gemini model instance."""
        if self._model is None and self.api_key:
            genai = _get_genai()
            genai.configure(api_key=self.api_key)
            self._model = genai.GenerativeModel("gemini-2.5-flash")
        return self._model

    async def generate_response(
        self,
        campaign_context: dict[str, Any],
        character_info: dict[str, Any] | None,
        user_action: str,
        recent_events: list[dict[str, Any]],
    ) -> str | None:
        """
        Generate a GM response for a user action.

        Args:
            campaign_context: Campaign details (name, description, settings)
            character_info: Player character details
            user_action: The user's action text
            recent_events: Recent events for context

        Returns:
            GM response text, or None if generation fails
        """
        model = self._get_model()
        if model is None:
            logger.warning("Gemini model not available, skipping GM response")
            return None

        prompt = self._build_prompt(
            campaign_context, character_info, user_action, recent_events
        )

        try:
            response = await model.generate_content_async(prompt)
            return response.text
        except Exception as e:
            logger.error(f"Failed to generate GM response: {e}")
            return None

    async def generate_response_stream(
        self,
        campaign_context: dict[str, Any],
        character_info: dict[str, Any] | None,
        user_action: str,
        recent_events: list[dict[str, Any]],
    ) -> AsyncGenerator[dict[str, Any], None]:
        """
        Generate a GM response as a stream for SSE.

        Yields SSE-compatible events with:
        - type: "chunk" | "done" | "error"
        - content: text chunk (for type="chunk")
        - event_id: the final event ID (for type="done")

        Args:
            campaign_context: Campaign details
            character_info: Player character details
            user_action: The user's action text
            recent_events: Recent events for context

        Yields:
            Dict with streaming event data
        """
        model = self._get_model()
        if model is None:
            yield {"type": "error", "message": "GM service not available"}
            return

        prompt = self._build_prompt(
            campaign_context, character_info, user_action, recent_events
        )

        full_response = ""
        try:
            # Use streaming API
            response = await model.generate_content_async(
                prompt,
                generation_config={"max_output_tokens": 2048},
                stream=True,
            )

            async for chunk in response:
                if chunk.text:
                    full_response += chunk.text
                    yield {
                        "type": "chunk",
                        "content": chunk.text,
                    }

            # Signal completion
            yield {
                "type": "done",
                "full_content": full_response,
            }

        except Exception as e:
            logger.error(f"Failed to generate GM response stream: {e}")
            yield {"type": "error", "message": str(e)}

    def _build_prompt(
        self,
        campaign_context: dict[str, Any],
        character_info: dict[str, Any] | None,
        user_action: str,
        recent_events: list[dict[str, Any]],
    ) -> str:
        """Build the prompt for the Gemini API."""
        campaign_name = campaign_context.get("name", "Unknown Campaign")
        campaign_desc = campaign_context.get("description", "No description provided.")
        campaign_settings = campaign_context.get("settings", {})

        # Build character section
        character_section = ""
        if character_info:
            char_name = character_info.get("name", "Unknown Hero")
            char_class = character_info.get("class", "Adventurer")
            char_race = character_info.get("race", "Unknown")
            char_level = character_info.get("level", 1)
            character_section = f"""
PLAYER CHARACTER:
- Name: {char_name}
- Class: {char_class}
- Race: {char_race}
- Level: {char_level}
"""
        else:
            character_section = "PLAYER CHARACTER: Unknown adventurer\n"

        # Build events section
        events_section = ""
        if recent_events:
            events_text = self._format_events(recent_events)
            events_section = f"""
RECENT EVENTS:
{events_text}
"""
        else:
            events_section = "RECENT EVENTS: This is the beginning of the adventure.\n"

        # Build settings section
        settings_section = ""
        if campaign_settings:
            tone = campaign_settings.get("tone", "balanced")
            style = campaign_settings.get("style", "standard")
            settings_section = f"""
GM STYLE:
- Tone: {tone}
- Narrative Style: {style}
"""

        prompt = f"""You are a Game Master for a tabletop RPG adventure. Your role is to narrate the story, control NPCs, and respond to player actions in an immersive and engaging way.

CAMPAIGN: {campaign_name}
{campaign_desc}
{settings_section}
{character_section}
{events_section}

PLAYER'S ACTION:
{user_action}

As the GM, describe what happens next. Be immersive and engaging, but keep your response concise (2-4 paragraphs max).

IMPORTANT RULES:
1. If this is a DICE ROLL result, interpret the outcome based on the roll:
   - Critical Hit (natural 20): Describe an spectacular success!
   - Critical Miss (natural 1): Describe a dramatic failure or complication
   - High roll (15+): Describe a successful outcome
   - Medium roll (10-14): Describe a partial success or success with complication
   - Low roll (<10): Describe a failure or setback

2. Focus on:
   - The immediate consequences of the action/roll
   - Sensory details and atmosphere
   - Any NPC reactions or dialogue
   - Clear opportunities for the player to continue

3. Do not speak for the player or make decisions for them.
4. End with something that prompts their next action."""

        return prompt

    def _format_events(self, events: list[dict[str, Any]], max_events: int = 10) -> str:
        """Format recent events for the prompt."""
        lines = []
        # Take only the most recent events
        events_to_format = events[-max_events:] if len(events) > max_events else events

        for event in events_to_format:
            event_type = event.get("type", "unknown")
            content = event.get("content", "")

            if event_type == "user_action":
                lines.append(f"[Player]: {content}")
            elif event_type == "gm_response":
                lines.append(f"[GM]: {content}")
            elif event_type == "system":
                lines.append(f"[System]: {content}")
            elif event_type == "dice_roll":
                metadata = event.get("metadata", {})
                total = metadata.get("total", "unknown")
                roll_type = metadata.get("roll_type", "roll")
                is_crit = metadata.get("is_critical_hit", False)
                is_fail = metadata.get("is_critical_miss", False)

                roll_desc = f"[Dice Roll - {roll_type}]: {content} (Total: {total})"
                if is_crit:
                    roll_desc += " **CRITICAL HIT!**"
                elif is_fail:
                    roll_desc += " **CRITICAL MISS!**"
                lines.append(roll_desc)
            else:
                lines.append(f"[{event_type}]: {content}")

        return "\n".join(lines)


# Service instance
_gm_service: GMService | None = None


def get_gm_service() -> GMService:
    """Get GM service instance."""
    global _gm_service
    if _gm_service is None:
        _gm_service = GMService()
    return _gm_service
