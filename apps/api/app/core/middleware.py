"""Custom middleware for the API."""

import time
import uuid
from collections.abc import Callable
from typing import Any

from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware


class RequestIdMiddleware(BaseHTTPMiddleware):
    """Add unique request ID to every request."""

    async def dispatch(
        self,
        request: Request,
        call_next: Callable[[Request], Any],
    ) -> Response:
        request_id = request.headers.get("X-Request-Id", str(uuid.uuid4()))
        state_dict = {"request_id": request_id}
        request.state._state.update(state_dict)  # type: ignore[union-attr]

        response = await call_next(request)
        response.headers["X-Request-Id"] = request_id
        return response


class LoggingMiddleware(BaseHTTPMiddleware):
    """Log request/response information in structured JSON format."""

    async def dispatch(
        self,
        request: Request,
        call_next: Callable[[Request], Any],
    ) -> Response:
        start_time = time.time()

        response = await call_next(request)

        duration_ms = (time.time() - start_time) * 1000
        request_id = getattr(request.state, "request_id", "unknown")

        # Log entry (would typically go to structured logger)
        log_entry = {
            "request_id": request_id,
            "method": request.method,
            "path": request.url.path,
            "query": str(request.query_params),
            "status_code": response.status_code,
            "duration_ms": round(duration_ms, 2),
        }

        # In production, use proper logging
        if response.status_code >= 400:
            print(f"ERROR: {log_entry}")  # noqa: T201
        else:
            print(f"INFO: {log_entry}")  # noqa: T201

        return response
