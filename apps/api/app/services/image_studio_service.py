"""Image Studio service for image generation and credit management."""

import base64
import io
import random
import string
from typing import Any

import google.generativeai as genai
from supabase import Client

from app.core.config import get_settings
from app.core.database import get_supabase_client
from app.core.exceptions import ForbiddenError, NotFoundError, ValidationError
from app.models.image_studio import (
    BACKGROUND_REMOVAL_COST,
    BackgroundRemovalRequest,
    CustomImageGenerationRequest,
    GeneratedImage,
    GeneratedImageListResponse,
    GeneratedImageResponse,
    ImageGenerationMode,
    ImageGenerationRequest,
    ImageSize,
    ImageSource,
    UserCredits,
    UserCreditsResponse,
)

settings = get_settings()

# Dev user ID that bypasses ownership checks
DEV_USER_ID = "00000000-0000-0000-0000-000000000001"

# Credit cost per generation
GENERATION_CREDIT_COST = 1


def generate_random_id(length: int = 8) -> str:
    """Generate a random alphanumeric ID."""
    return "".join(random.choices(string.ascii_lowercase + string.digits, k=length))


class ImageStudioService:
    """Service for image generation and credit management."""

    def __init__(self, client: Client | None = None) -> None:
        self.client = client or get_supabase_client()
        self.gemini_configured = False
        if settings.gemini_api_key:
            genai.configure(api_key=settings.gemini_api_key)
            self.gemini_configured = True

    def _is_dev_user(self, user_id: str) -> bool:
        """Check if user is a dev user (bypasses ownership checks)."""
        return settings.debug and user_id == DEV_USER_ID

    def _get_size_dimensions(self, size_id: ImageSize) -> tuple[int, int]:
        """Get pixel dimensions for a size ID."""
        size_map = {
            ImageSize.SQUARE: (512, 512),
            ImageSize.RATIO_4_3: (640, 480),
            ImageSize.RATIO_3_4: (480, 640),
            ImageSize.RATIO_16_9: (800, 450),
            ImageSize.RATIO_9_16: (450, 800),
        }
        return size_map.get(size_id, (512, 512))

    async def _get_or_create_user_credits(self, user_id: str) -> dict[str, Any]:
        """Get or create user credits record."""
        response = self.client.rpc(
            "get_or_create_user_credits", {"p_profile_id": user_id}
        ).execute()
        return response.data

    async def _deduct_credits(
        self,
        user_id: str,
        amount: int,
        description: str | None = None,
        related_entity_id: str | None = None,
        related_entity_type: str | None = None,
    ) -> bool:
        """Deduct credits from user balance."""
        response = self.client.rpc(
            "deduct_credits",
            {
                "p_profile_id": user_id,
                "p_amount": amount,
                "p_description": description,
                "p_related_entity_id": related_entity_id,
                "p_related_entity_type": related_entity_type,
            },
        ).execute()
        return response.data

    async def _upload_image_to_storage(
        self, user_id: str, image_data: bytes, filename: str
    ) -> str:
        """Upload image to Supabase storage."""
        path = f"{user_id}/{filename}"

        response = self.client.storage.from_("generated-images").upload(
            path,
            image_data,
            {"content-type": "image/png", "x-upsert": "true"},
        )

        if hasattr(response, "error") and response.error:
            raise ValidationError(f"Failed to upload image: {response.error}")

        # Get public URL
        public_url = self.client.storage.from_("generated-images").get_public_url(path)
        return public_url

    async def _generate_image_with_gemini(self, prompt: str) -> bytes:
        """Generate image using Gemini 2.0 Flash with native image generation."""
        if not self.gemini_configured:
            raise ValidationError("Gemini API key not configured")

        # Use Gemini 2.0 Flash with image generation
        model = genai.GenerativeModel('gemini-2.0-flash-preview-image-generation')

        # Configure for image generation
        generation_config = {
            "response_modalities": ["IMAGE", "TEXT"],
        }

        # Enhance prompt for better image generation
        enhanced_prompt = f"""Generate a detailed fantasy RPG style image: {prompt}

Style: Digital art, fantasy illustration, vibrant colors, professional quality.
Make it suitable for a role-playing game character portrait or scene."""

        response = model.generate_content(
            enhanced_prompt,
            generation_config=generation_config,
        )

        # Extract image from response
        for part in response.candidates[0].content.parts:
            if part.inline_data is not None:
                return part.inline_data.data

        raise ValidationError("Gemini did not generate an image")

    def _generate_fallback_image(self, prompt: str, size_id: ImageSize) -> bytes:
        """Generate a fallback placeholder image if Gemini fails."""
        try:
            from PIL import Image, ImageDraw, ImageFont

            width, height = self._get_size_dimensions(size_id)
            img = Image.new("RGB", (width, height), color=(30, 41, 59))
            draw = ImageDraw.Draw(img)

            # Add gradient effect
            for y in range(height):
                ratio = y / height
                r = int(30 + ratio * 20)
                g = int(41 + ratio * 30)
                b = int(59 + ratio * 40)
                draw.line([(0, y), (width, y)], fill=(r, g, b))

            draw.rectangle([20, 20, width - 20, height - 20], outline=(100, 116, 139), width=2)

            try:
                font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 16)
            except (OSError, IOError):
                font = ImageFont.load_default()

            title = "AI Generated Image"
            draw.text((width // 2, height // 3), title, fill=(148, 163, 184), font=font, anchor="mm")

            prompt_preview = prompt[:100] + "..." if len(prompt) > 100 else prompt
            words = prompt_preview.split()
            lines = []
            current_line = ""
            for word in words:
                test_line = current_line + " " + word if current_line else word
                if len(test_line) > 30:
                    if current_line:
                        lines.append(current_line)
                    current_line = word
                else:
                    current_line = test_line
            if current_line:
                lines.append(current_line)

            y_offset = height // 2
            for line in lines[:3]:
                draw.text((width // 2, y_offset), line, fill=(100, 116, 139), font=font, anchor="mm")
                y_offset += 24

            buffer = io.BytesIO()
            img.save(buffer, format="PNG")
            return buffer.getvalue()
        except ImportError:
            return base64.b64decode(
                "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
            )

    async def generate_image(
        self, user_id: str, request: ImageGenerationRequest
    ) -> GeneratedImageResponse:
        """Generate an image based on the request."""
        # Check if user has enough credits
        credits = await self._get_or_create_user_credits(user_id)
        if credits["balance"] < GENERATION_CREDIT_COST:
            raise ValidationError(
                f"Insufficient credits. Need {GENERATION_CREDIT_COST}, have {credits['balance']}"
            )

        # Generate image with Gemini
        image_data: bytes
        source = ImageSource.MOCK

        if self.gemini_configured:
            try:
                image_data = await self._generate_image_with_gemini(request.prompt)
                source = ImageSource.GEMINI
            except Exception as e:
                print(f"Gemini generation failed: {e}, using fallback")  # noqa: T201
                image_data = self._generate_fallback_image(request.prompt, request.size_id)
        else:
            image_data = self._generate_fallback_image(request.prompt, request.size_id)

        # Upload to storage
        filename = f"{generate_random_id()}.png"
        image_url = await self._upload_image_to_storage(user_id, image_data, filename)

        # Deduct credits after successful generation
        await self._deduct_credits(
            user_id,
            GENERATION_CREDIT_COST,
            description="Image generation",
            related_entity_type="image_generation",
        )

        # Save image record
        image_record = {
            "profile_id": user_id,
            "url": image_url,
            "prompt": request.prompt,
            "source": source,
            "mode": request.mode,
            "model": "gemini",
            "size_id": request.size_id,
            "credits_used": GENERATION_CREDIT_COST,
            "source_image_urls": request.source_image_urls,
        }

        response = self.client.table("profiles_images").insert(image_record).execute()

        if not response.data:
            raise ValidationError("Failed to save image record")

        saved_image = response.data[0]

        # Get remaining credits
        credits = await self._get_or_create_user_credits(user_id)

        return GeneratedImageResponse(
            request_id=request.request_id,
            image=GeneratedImage(
                id=saved_image["id"],
                profile_id=saved_image["profile_id"],
                url=saved_image["url"],
                prompt=saved_image["prompt"],
                source=ImageSource(saved_image["source"]) if saved_image.get("source") else None,
                mode=ImageGenerationMode(saved_image["mode"]),
                model="gemini",
                size_id=ImageSize(saved_image["size_id"]),
                credits_used=saved_image["credits_used"],
                source_image_urls=saved_image.get("source_image_urls"),
                metadata=saved_image.get("metadata"),
                created_at=saved_image["created_at"],
            ),
            credits_remaining=credits["balance"],
        )

    async def generate_custom_image(
        self, user_id: str, request: CustomImageGenerationRequest
    ) -> GeneratedImageResponse:
        """Generate a custom image for workshop entities."""
        # Build prompt from entity info
        prompt_parts = [f"{request.entity_type} named {request.entity_name}"]

        if request.entity_description:
            prompt_parts.append(request.entity_description)

        if request.style_hints:
            prompt_parts.extend(request.style_hints)

        prompt = ", ".join(prompt_parts)

        # Create a standard generation request
        gen_request = ImageGenerationRequest(
            request_id=request.request_id,
            mode=ImageGenerationMode.TEXT_TO_IMAGE,
            prompt=prompt,
            size_id=request.size_id,
        )

        return await self.generate_image(user_id, gen_request)

    async def remove_background(
        self, user_id: str, request: BackgroundRemovalRequest
    ) -> GeneratedImageResponse:
        """Remove background from an image."""
        # Check if user has enough credits
        credits = await self._get_or_create_user_credits(user_id)
        if credits["balance"] < BACKGROUND_REMOVAL_COST:
            raise ValidationError(
                f"Insufficient credits. Need {BACKGROUND_REMOVAL_COST}, have {credits['balance']}"
            )

        # For now, create a mock processed image
        prompt = f"Background removed from: {request.image_url}"
        image_data = self._generate_fallback_image(prompt, ImageSize.SQUARE)

        # Upload to storage
        filename = f"{generate_random_id()}_nobg.png"
        image_url = await self._upload_image_to_storage(user_id, image_data, filename)

        # Deduct credits
        await self._deduct_credits(
            user_id,
            BACKGROUND_REMOVAL_COST,
            description="Background removal",
            related_entity_type="background_removal",
        )

        # Save image record
        image_record = {
            "profile_id": user_id,
            "url": image_url,
            "prompt": prompt,
            "source": ImageSource.MOCK,
            "mode": ImageGenerationMode.REMOVE_BG,
            "model": "gemini",
            "size_id": ImageSize.SQUARE,
            "credits_used": BACKGROUND_REMOVAL_COST,
            "source_image_urls": [request.image_url],
        }

        response = self.client.table("profiles_images").insert(image_record).execute()

        if not response.data:
            raise ValidationError("Failed to save image record")

        saved_image = response.data[0]

        # Get remaining credits
        credits = await self._get_or_create_user_credits(user_id)

        return GeneratedImageResponse(
            request_id=request.request_id,
            image=GeneratedImage(
                id=saved_image["id"],
                profile_id=saved_image["profile_id"],
                url=saved_image["url"],
                prompt=saved_image["prompt"],
                source=ImageSource.MOCK,
                mode=ImageGenerationMode(saved_image["mode"]),
                model="gemini",
                size_id=ImageSize(saved_image["size_id"]),
                credits_used=saved_image["credits_used"],
                source_image_urls=saved_image.get("source_image_urls"),
                metadata=saved_image.get("metadata"),
                created_at=saved_image["created_at"],
            ),
            credits_remaining=credits["balance"],
        )

    async def list_user_images(
        self,
        user_id: str,
        limit: int = 20,
        offset: int = 0,
        mode: ImageGenerationMode | None = None,
    ) -> GeneratedImageListResponse:
        """List user's generated images."""
        query = (
            self.client.table("profiles_images")
            .select("*", count="exact")
            .eq("profile_id", user_id)
            .order("created_at", desc=True)
            .range(offset, offset + limit - 1)
        )

        if mode:
            query = query.eq("mode", mode)

        response = query.execute()

        images = [
            GeneratedImage(
                id=img["id"],
                profile_id=img["profile_id"],
                url=img["url"],
                prompt=img["prompt"],
                source=ImageSource(img["source"]) if img.get("source") else None,
                mode=ImageGenerationMode(img["mode"]),
                model="gemini",
                size_id=ImageSize(img["size_id"]),
                credits_used=img["credits_used"],
                source_image_urls=img.get("source_image_urls"),
                metadata=img.get("metadata"),
                created_at=img["created_at"],
            )
            for img in (response.data or [])
        ]

        total = response.count if hasattr(response, "count") else len(images)

        return GeneratedImageListResponse(images=images, total=total or 0)

    async def get_image(self, user_id: str, image_id: str) -> GeneratedImage:
        """Get a single generated image by ID."""
        response = (
            self.client.table("profiles_images")
            .select("*")
            .eq("id", image_id)
            .single()
            .execute()
        )

        if not response.data:
            raise NotFoundError("Image not found")

        img = response.data

        # Check ownership
        if img["profile_id"] != user_id and not self._is_dev_user(user_id):
            raise ForbiddenError("You don't have access to this image")

        return GeneratedImage(
            id=img["id"],
            profile_id=img["profile_id"],
            url=img["url"],
            prompt=img["prompt"],
            source=ImageSource(img["source"]) if img.get("source") else None,
            mode=ImageGenerationMode(img["mode"]),
            model="gemini",
            size_id=ImageSize(img["size_id"]),
            credits_used=img["credits_used"],
            source_image_urls=img.get("source_image_urls"),
            metadata=img.get("metadata"),
            created_at=img["created_at"],
        )

    async def delete_image(self, user_id: str, image_id: str) -> None:
        """Delete a generated image."""
        # Get image first to check ownership
        image = await self.get_image(user_id, image_id)

        # Delete from storage
        try:
            url_parts = image.url.split("/generated-images/")
            if len(url_parts) > 1:
                path = url_parts[1]
                self.client.storage.from_("generated-images").remove([path])
        except Exception as e:
            print(f"Failed to delete image from storage: {e}")  # noqa: T201

        # Delete from database
        self.client.table("profiles_images").delete().eq("id", image_id).execute()

    async def get_user_credits(self, user_id: str) -> UserCreditsResponse:
        """Get user's credit balance."""
        credits = await self._get_or_create_user_credits(user_id)

        return UserCreditsResponse(
            credits=UserCredits(
                balance=credits["balance"],
                total_purchased=credits["total_purchased"],
                total_used=credits["total_used"],
            )
        )


# Global service instance
_image_studio_service: ImageStudioService | None = None


def get_image_studio_service() -> ImageStudioService:
    """Get image studio service instance."""
    global _image_studio_service
    if _image_studio_service is None:
        _image_studio_service = ImageStudioService()
    return _image_studio_service
