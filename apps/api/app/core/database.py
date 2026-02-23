"""Supabase database client."""

from functools import lru_cache

from supabase import Client, create_client

from app.core.config import Settings, get_settings


@lru_cache
def get_supabase_client(settings: Settings | None = None) -> Client:
    """Get cached Supabase client instance."""
    if settings is None:
        settings = get_settings()
    return create_client(
        settings.supabase_url,
        settings.supabase_service_role_key,
    )


@lru_cache
def get_supabase_client_anon(settings: Settings | None = None) -> Client:
    """Get cached Supabase client with anon key (for RLS-enabled operations)."""
    if settings is None:
        settings = get_settings()
    return create_client(
        settings.supabase_url,
        settings.supabase_anon_key,
    )
