"""FastAPI application factory and main entry point."""

from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import get_settings
from app.core.exceptions import APIError
from app.core.middleware import LoggingMiddleware, RequestIdMiddleware
from app.routers import campaigns, characters, encounters, events, image_studio, party, profile, workshop, worlds, workspaces

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):  # noqa: ARG001
    """Application lifespan handler for startup/shutdown events."""
    # Startup
    print(f"Starting {settings.app_name} v{settings.app_version}")  # noqa: T201
    yield
    # Shutdown
    print("Shutting down...")  # noqa: T201


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description="FastAPI backend for the RPG platform",
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
        lifespan=lifespan,
    )

    # Add middleware (order matters - last added is first executed)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.add_middleware(LoggingMiddleware)
    app.add_middleware(RequestIdMiddleware)

    # Exception handlers
    @app.exception_handler(APIError)
    async def api_error_handler(request: Request, exc: APIError) -> JSONResponse:
        """Handle custom API errors with consistent envelope format."""
        request_id = getattr(request.state, "request_id", "unknown")
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "error": {
                    "code": exc.code,
                    "message": exc.message,
                    "details": exc.details,
                    "requestId": request_id,
                }
            },
        )

    @app.exception_handler(Exception)
    async def generic_error_handler(request: Request, exc: Exception) -> JSONResponse:
        """Handle unexpected errors."""
        request_id = getattr(request.state, "request_id", "unknown")
        if settings.debug:
            message = str(exc)
        else:
            message = "An unexpected error occurred"
        return JSONResponse(
            status_code=500,
            content={
                "error": {
                    "code": "INTERNAL_ERROR",
                    "message": message,
                    "details": [],
                    "requestId": request_id,
                }
            },
        )

    # Health check endpoint
    @app.get("/health", tags=["Health"])
    async def health_check() -> dict[str, str]:
        """Health check endpoint for monitoring and load balancers."""
        return {"status": "ok"}

    # API info endpoint
    @app.get("/api/v1/", tags=["Meta"])
    async def api_info() -> dict[str, Any]:
        """API information and available endpoints."""
        return {
            "name": settings.app_name,
            "version": settings.app_version,
            "docs": "/docs",
            "openapi": "/openapi.json",
        }

    # Include routers
    # IMPORTANT: party router must come BEFORE campaigns router
    # because party has static routes like /campaigns/my-campaigns
    # that would otherwise be caught by /campaigns/{campaign_id}
    app.include_router(workspaces.router, prefix="/api/v1")
    app.include_router(party.router, prefix="/api/v1")
    app.include_router(campaigns.router, prefix="/api/v1")
    app.include_router(characters.router, prefix="/api/v1")
    app.include_router(events.router, prefix="/api/v1")
    app.include_router(encounters.router, prefix="/api/v1")
    app.include_router(worlds.router, prefix="/api/v1")
    app.include_router(workshop.router, prefix="/api/v1")
    app.include_router(image_studio.router, prefix="/api/v1")
    app.include_router(profile.router, prefix="/api/v1")

    return app


app = create_app()
