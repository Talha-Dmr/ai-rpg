"""Image Studio models for request/response handling."""

from enum import Enum
from typing import Any

from pydantic import BaseModel, Field


class ImageGenerationMode(str, Enum):
    """Image generation modes."""

    TEXT_TO_IMAGE = "text-to-image"
    IMAGE_TO_IMAGE = "image-to-image"
    COMBINE = "combine"
    REMOVE_BG = "remove-bg"


class ImageSize(str, Enum):
    """Available image sizes/aspect ratios."""

    SQUARE = "1:1"
    RATIO_4_3 = "4:3"
    RATIO_3_4 = "3:4"
    RATIO_16_9 = "16:9"
    RATIO_9_16 = "9:16"


class ImageSource(str, Enum):
    """Image generation source."""

    GEMINI = "gemini"
    MOCK = "mock"


# Credit costs
GENERATION_CREDIT_COST = 1
BACKGROUND_REMOVAL_COST = 1


class ImageGenerationRequest(BaseModel):
    """Request model for image generation."""

    request_id: str = Field(..., description="Unique request identifier")
    mode: ImageGenerationMode = Field(
        default=ImageGenerationMode.TEXT_TO_IMAGE,
        description="Generation mode",
    )
    prompt: str = Field(..., min_length=1, max_length=4000, description="Image prompt")
    size_id: ImageSize = Field(
        default=ImageSize.SQUARE,
        description="Image size/aspect ratio",
    )
    source_image_urls: list[str] | None = Field(
        default=None,
        description="Source images for edit/combine modes",
    )


class CustomImageGenerationRequest(BaseModel):
    """Request model for custom image generation (Workshop integration)."""

    request_id: str = Field(..., description="Unique request identifier")
    entity_type: str = Field(
        ...,
        description="Type of entity (character, monster, item, etc.)",
    )
    entity_name: str = Field(..., description="Name of the entity")
    entity_description: str | None = Field(
        default=None,
        description="Description to include in prompt",
    )
    style_hints: list[str] | None = Field(
        default=None,
        description="Additional style hints",
    )
    size_id: ImageSize = Field(
        default=ImageSize.SQUARE,
        description="Image size/aspect ratio",
    )


class BackgroundRemovalRequest(BaseModel):
    """Request model for background removal."""

    request_id: str = Field(..., description="Unique request identifier")
    image_url: str = Field(..., description="URL of the image to remove background from")


class GeneratedImage(BaseModel):
    """Model for a generated image."""

    id: str
    profile_id: str
    url: str
    prompt: str
    source: ImageSource | None = None
    mode: ImageGenerationMode
    model: str
    size_id: ImageSize
    credits_used: int = 0
    source_image_urls: list[str] | None = None
    metadata: dict[str, Any] | None = None
    created_at: str


class GeneratedImageResponse(BaseModel):
    """Response model for image generation."""

    request_id: str
    image: GeneratedImage
    credits_remaining: int


class UserCredits(BaseModel):
    """Model for user credits."""

    balance: int
    total_purchased: int
    total_used: int


class UserCreditsResponse(BaseModel):
    """Response model for user credits."""

    credits: UserCredits


class CreditTransaction(BaseModel):
    """Model for a credit transaction."""

    id: str
    profile_id: str
    amount: int
    transaction_type: str
    description: str | None = None
    related_entity_id: str | None = None
    related_entity_type: str | None = None
    created_at: str


class GeneratedImageListResponse(BaseModel):
    """Response model for listing generated images."""

    images: list[GeneratedImage]
    total: int
