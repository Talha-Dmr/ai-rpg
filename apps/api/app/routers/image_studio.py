"""Image Studio API router for image generation and credit management."""

from typing import Any

from fastapi import APIRouter, Depends, Query

from app.core.security import get_current_user
from app.models.image_studio import (
    BackgroundRemovalRequest,
    CustomImageGenerationRequest,
    GeneratedImageListResponse,
    GeneratedImageResponse,
    ImageGenerationMode,
    ImageGenerationRequest,
    UserCreditsResponse,
)
from app.services.image_studio_service import ImageStudioService, get_image_studio_service

router = APIRouter(prefix="/image-studio", tags=["Image Studio"])


def _serialize(obj: dict[str, Any] | object) -> dict[str, Any]:
    """Serialize object for JSON response."""
    if hasattr(obj, "model_dump"):
        obj = obj.model_dump()

    if not isinstance(obj, dict):
        return obj

    result = {}
    for k, v in obj.items():
        if hasattr(v, "hex"):
            result[k] = str(v)
        elif hasattr(v, "value"):  # Enum
            result[k] = v.value
        elif isinstance(v, dict):
            result[k] = _serialize(v)
        elif isinstance(v, list):
            result[k] = [_serialize(i) if isinstance(i, dict) else i for i in v]
        else:
            result[k] = v
    return result


# ============================================================================
# Image Generation
# ============================================================================


@router.post("", response_model=dict, status_code=201)
async def generate_image(
    data: ImageGenerationRequest,
    user: dict = Depends(get_current_user),
    service: ImageStudioService = Depends(get_image_studio_service),
) -> dict[str, Any]:
    """Generate an image based on the provided prompt."""
    result = await service.generate_image(user["id"], data)
    return {
        "data": _serialize(result),
        "requestId": data.request_id,
    }


@router.post("/custom", response_model=dict, status_code=201)
async def generate_custom_image(
    data: CustomImageGenerationRequest,
    user: dict = Depends(get_current_user),
    service: ImageStudioService = Depends(get_image_studio_service),
) -> dict[str, Any]:
    """Generate a custom image for workshop entities."""
    result = await service.generate_custom_image(user["id"], data)
    return {
        "data": _serialize(result),
        "requestId": data.request_id,
    }


@router.post("/background-removal", response_model=dict, status_code=201)
async def remove_background(
    data: BackgroundRemovalRequest,
    user: dict = Depends(get_current_user),
    service: ImageStudioService = Depends(get_image_studio_service),
) -> dict[str, Any]:
    """Remove background from an image."""
    result = await service.remove_background(user["id"], data)
    return {
        "data": _serialize(result),
        "requestId": data.request_id,
    }


# ============================================================================
# Image Management
# ============================================================================


@router.get("", response_model=dict)
async def list_images(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    mode: ImageGenerationMode | None = Query(None),
    user: dict = Depends(get_current_user),
    service: ImageStudioService = Depends(get_image_studio_service),
) -> dict[str, Any]:
    """List user's generated images."""
    result = await service.list_user_images(user["id"], limit, offset, mode)
    return {
        "data": [_serialize(img) for img in result.images],
        "total": result.total,
        "requestId": "list-images",
    }


@router.get("/credits", response_model=dict)
async def get_credits(
    user: dict = Depends(get_current_user),
    service: ImageStudioService = Depends(get_image_studio_service),
) -> dict[str, Any]:
    """Get user's credit balance."""
    result = await service.get_user_credits(user["id"])
    return {
        "data": _serialize(result.credits),
        "requestId": "get-credits",
    }


@router.get("/{image_id}", response_model=dict)
async def get_image(
    image_id: str,
    user: dict = Depends(get_current_user),
    service: ImageStudioService = Depends(get_image_studio_service),
) -> dict[str, Any]:
    """Get a single generated image by ID."""
    result = await service.get_image(user["id"], image_id)
    return {
        "data": _serialize(result),
        "requestId": "get-image",
    }


@router.delete("/{image_id}", response_model=dict)
async def delete_image(
    image_id: str,
    user: dict = Depends(get_current_user),
    service: ImageStudioService = Depends(get_image_studio_service),
) -> dict[str, Any]:
    """Delete a generated image."""
    await service.delete_image(user["id"], image_id)
    return {
        "data": {"deleted": True},
        "requestId": "delete-image",
    }
