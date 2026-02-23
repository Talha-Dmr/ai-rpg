"""Common Pydantic models for API responses."""

from typing import Any, Generic, TypeVar

from pydantic import BaseModel, ConfigDict, Field

T = TypeVar("T")


class BaseResponseModel(BaseModel):
    """Base model for all API response models."""

    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True,
    )


class PaginationMeta(BaseModel):
    """Pagination metadata for list responses."""

    page: int = Field(..., ge=1, description="Current page number")
    per_page: int = Field(..., ge=1, le=100, description="Items per page")
    total: int = Field(..., ge=0, description="Total number of items")
    total_pages: int = Field(..., ge=0, description="Total number of pages")
    has_next: bool = Field(..., description="Whether there is a next page")
    has_prev: bool = Field(..., description="Whether there is a previous page")


class PaginatedResponse(BaseResponseModel, Generic[T]):
    """Generic paginated response model."""

    data: list[T]
    pagination: PaginationMeta


class SuccessResponse(BaseResponseModel):
    """Standard success response for single item."""

    data: dict[str, Any] | None = None
    request_id: str | None = None


class ErrorDetail(BaseModel):
    """Details about a specific error."""

    field: str | None = None
    message: str
    value: Any | None = None


class ErrorBody(BaseModel):
    """Error response body."""

    code: str
    message: str
    details: list[ErrorDetail] = []
    request_id: str | None = None


class ErrorResponse(BaseModel):
    """Standard error response envelope."""

    error: ErrorBody


class HealthResponse(BaseModel):
    """Health check response."""

    status: str = "ok"


class APIInfoResponse(BaseModel):
    """API information response."""

    name: str
    version: str
    docs: str
    openapi: str | None = None
