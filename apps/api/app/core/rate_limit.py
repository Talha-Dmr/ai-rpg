"""Rate limiting utilities."""

import time
from collections import defaultdict
from collections.abc import Callable
from threading import Lock
from typing import Any

from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware

from app.core.config import get_settings
from app.core.exceptions import RateLimitedError

settings = get_settings()


class InMemoryRateLimiter:
    """Simple in-memory rate limiter using sliding window algorithm.

    Note: For production, use Redis-based rate limiting.
    """

    def __init__(self, requests: int, window_seconds: int) -> None:
        self.requests = requests
        self.window_seconds = window_seconds
        self._store: dict[str, list[float]] = defaultdict(list)
        self._lock = Lock()

    def is_allowed(self, key: str) -> tuple[bool, int, int]:
        """Check if a request is allowed for the given key.

        Args:
            key: Unique identifier for rate limiting (e.g., IP, user ID)

        Returns:
            tuple: (is_allowed, remaining_requests, retry_after_seconds)
        """
        now = time.time()
        window_start = now - self.window_seconds

        with self._lock:
            # Remove expired entries
            self._store[key] = [
                ts for ts in self._store[key] if ts > window_start
            ]

            current_count = len(self._store[key])

            if current_count >= self.requests:
                # Calculate retry-after
                oldest = min(self._store[key]) if self._store[key] else now
                retry_after = int(oldest + self.window_seconds - now) + 1
                return False, 0, retry_after

            # Add current request
            self._store[key].append(now)
            remaining = self.requests - current_count - 1
            return True, remaining, 0

    def get_headers(self, key: str) -> dict[str, str]:
        """Get rate limit headers for a key."""
        is_allowed, remaining, retry_after = self.is_allowed(key)
        return {
            "X-RateLimit-Limit": str(self.requests),
            "X-RateLimit-Remaining": str(remaining),
            "X-RateLimit-Reset": str(self.window_seconds),
        }


# Global rate limiter instance
_rate_limiter: InMemoryRateLimiter | None = None


def get_rate_limiter() -> InMemoryRateLimiter:
    """Get the global rate limiter instance."""
    global _rate_limiter
    if _rate_limiter is None:
        _rate_limiter = InMemoryRateLimiter(
            requests=settings.rate_limit_requests,
            window_seconds=settings.rate_limit_window_seconds,
        )
    return _rate_limiter


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Middleware to enforce rate limiting."""

    def __init__(self, app: Any, requests: int = 100, window_seconds: int = 60) -> None:
        super().__init__(app)
        self.limiter = InMemoryRateLimiter(requests, window_seconds)

    async def dispatch(
        self,
        request: Request,
        call_next: Callable[[Request], Any],
    ) -> Response:
        # Skip rate limiting for health checks
        if request.url.path == "/health":
            return await call_next(request)

        # Use IP address as key (could also use user ID if authenticated)
        key = self._get_client_key(request)

        is_allowed, remaining, retry_after = self.limiter.is_allowed(key)

        response = await call_next(request) if is_allowed else None

        if not is_allowed:
            from fastapi.responses import JSONResponse

            response = JSONResponse(
                status_code=429,
                content={
                    "error": {
                        "code": "RATE_LIMITED",
                        "message": "Too many requests",
                        "details": [],
                        "requestId": getattr(request.state, "request_id", "unknown"),
                    }
                },
                headers={
                    "Retry-After": str(retry_after),
                    "X-RateLimit-Limit": str(self.limiter.requests),
                    "X-RateLimit-Remaining": "0",
                },
            )

        # Add rate limit headers to response
        if response:
            response.headers["X-RateLimit-Limit"] = str(self.limiter.requests)
            response.headers["X-RateLimit-Remaining"] = str(remaining)

        return response

    def _get_client_key(self, request: Request) -> str:
        """Get a unique key for the client."""
        # Try X-Forwarded-For first (behind proxy)
        forwarded = request.headers.get("X-Forwarded-For")
        if forwarded:
            return forwarded.split(",")[0].strip()

        # Fall back to direct client IP
        if request.client:
            return request.client.host

        return "unknown"
