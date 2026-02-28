"""Security utilities for JWT validation and API key handling."""

import hashlib
import secrets
from functools import lru_cache
from typing import Any

import httpx
import jwt
from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.config import get_settings
from app.core.exceptions import UnauthorizedError

settings = get_settings()
security = HTTPBearer(auto_error=False)

# Cache for JWKS keys
_jwks_cache: dict[str, Any] | None = None


def hash_api_key(key: str) -> str:
    """Hash an API key using SHA-256."""
    return hashlib.sha256(key.encode()).hexdigest()


def generate_api_key() -> tuple[str, str, str]:
    """Generate a new API key with prefix.

    Returns:
        tuple: (full_key, key_hash, prefix)
    """
    full_key = secrets.token_urlsafe(32)
    key_hash = hash_api_key(full_key)
    prefix = full_key[:8]
    return full_key, key_hash, prefix


@lru_cache
def get_jwks_url() -> str:
    """Get the JWKS URL for the Supabase project."""
    return f"{settings.supabase_url}/auth/v1/.well-known/jwks.json"


async def fetch_jwks() -> dict[str, Any]:
    """Fetch JWKS from Supabase.

    Returns:
        dict: The JWKS containing public keys
    """
    global _jwks_cache

    if _jwks_cache is not None:
        return _jwks_cache

    jwks_url = get_jwks_url()
    async with httpx.AsyncClient() as client:
        response = await client.get(jwks_url)
        response.raise_for_status()
        _jwks_cache = response.json()
        return _jwks_cache


def get_public_key(jwks: dict[str, Any], kid: str) -> str | None:
    """Get the public key for a given key ID.

    Args:
        jwks: The JWKS containing public keys
        kid: The key ID to look up

    Returns:
        str | None: The public key in PEM format or None
    """
    for key in jwks.get("keys", []):
        if key.get("kid") == kid:
            kty = key.get("kty", "")
            if kty == "EC":
                return jwt.algorithms.ECAlgorithm.from_jwk(key)  # type: ignore[no-any-return]
            else:
                return jwt.algorithms.RSAAlgorithm.from_jwk(key)  # type: ignore[no-any-return]
    return None


def verify_jwt_token(token: str) -> dict[str, Any]:
    """Verify and decode a JWT token from Supabase Auth using JWKS.

    Args:
        token: The JWT token to verify

    Returns:
        dict: The decoded token payload

    Raises:
        UnauthorizedError: If the token is invalid or expired
    """
    import asyncio

    try:
        # Get the key ID from the token header
        unverified_header = jwt.get_unverified_header(token)
        kid = unverified_header.get("kid")

        if not kid:
            raise UnauthorizedError("Invalid token: missing key ID")

        # Fetch JWKS (sync wrapper)
        try:
            loop = asyncio.get_event_loop()
        except RuntimeError:
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)

        jwks = loop.run_until_complete(fetch_jwks())

        # Get the public key
        public_key = get_public_key(jwks, kid)
        if not public_key:
            raise UnauthorizedError("Invalid token: key not found")

        # Verify and decode the token
        payload = jwt.decode(
            token,
            public_key,
            algorithms=["RS256", "ES256"],
            audience="authenticated",
            issuer=f"{settings.supabase_url}/auth/v1",
        )
        return payload

    except jwt.ExpiredSignatureError as e:
        raise UnauthorizedError("Token has expired") from e
    except jwt.InvalidTokenError as e:
        raise UnauthorizedError(f"Invalid token: {e}") from e
    except Exception as e:
        raise UnauthorizedError(f"Token verification failed: {e}") from e


async def verify_jwt_token_async(token: str) -> dict[str, Any]:
    """Async version of JWT token verification.

    Args:
        token: The JWT token to verify

    Returns:
        dict: The decoded token payload

    Raises:
        UnauthorizedError: If the token is invalid or expired
    """
    try:
        # Get the key ID from the token header
        unverified_header = jwt.get_unverified_header(token)
        kid = unverified_header.get("kid")

        if not kid:
            raise UnauthorizedError("Invalid token: missing key ID")

        # Fetch JWKS
        jwks = await fetch_jwks()

        # Get the public key
        public_key = get_public_key(jwks, kid)
        if not public_key:
            raise UnauthorizedError("Invalid token: key not found")

        # Verify and decode the token
        payload = jwt.decode(
            token,
            public_key,
            algorithms=["RS256", "ES256"],
            audience="authenticated",
            issuer=f"{settings.supabase_url}/auth/v1",
        )
        return payload

    except jwt.ExpiredSignatureError as e:
        raise UnauthorizedError("Token has expired") from e
    except jwt.InvalidTokenError as e:
        raise UnauthorizedError(f"Invalid token: {e}") from e
    except httpx.HTTPError as e:
        raise UnauthorizedError(f"Failed to fetch verification keys: {e}") from e
    except Exception as e:
        raise UnauthorizedError(f"Token verification failed: {e}") from e


async def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
) -> dict[str, Any]:
    """Get the current authenticated user from the JWT token.

    Args:
        request: The FastAPI request object
        credentials: The authorization credentials

    Returns:
        dict: User information from the JWT token

    Raises:
        UnauthorizedError: If no valid token is provided
    """
    # Dev mode: allow requests without auth in development
    if settings.debug and settings.environment == "development":
        # Check for dev bypass header or missing credentials
        dev_bypass = request.headers.get("X-Dev-Bypass", "false")
        if dev_bypass == "true" or credentials is None:
            user_info = {
                "id": "00000000-0000-0000-0000-000000000001",
                "email": "dev@example.com",
                "role": "authenticated",
            }
            state_dict = {"user": user_info}
            request.state._state.update(state_dict)  # type: ignore[union-attr]
            return user_info

    if credentials is None:
        raise UnauthorizedError("Missing authorization header")

    token = credentials.credentials
    payload = await verify_jwt_token_async(token)

    # Store user info in request state for later use
    user_info = {
        "id": payload.get("sub"),
        "email": payload.get("email"),
        "role": payload.get("role"),
    }
    state_dict = {"user": user_info}
    request.state._state.update(state_dict)  # type: ignore[union-attr]

    return user_info


async def get_current_user_optional(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
) -> dict[str, Any] | None:
    """Get the current user if authenticated, otherwise return None."""
    if credentials is None:
        return None
    try:
        return await get_current_user(request, credentials)
    except UnauthorizedError:
        return None


def clear_jwks_cache() -> None:
    """Clear the JWKS cache (useful for testing or key rotation)."""
    global _jwks_cache
    _jwks_cache = None
