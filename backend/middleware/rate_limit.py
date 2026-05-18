"""Rate limiting middleware using in-memory sliding window."""
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse
from collections import defaultdict, deque
from datetime import datetime
import time

class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, max_requests: int = 100, window_seconds: int = 60):
        super().__init__(app)
        self.max_requests   = max_requests
        self.window_seconds = window_seconds
        self._requests: dict = defaultdict(deque)
        # Exempt health check endpoints
        self._exempt = {"/", "/health", "/docs", "/redoc", "/openapi.json"}

    async def dispatch(self, request: Request, call_next):
        if request.url.path in self._exempt:
            return await call_next(request)

        client_ip = request.client.host if request.client else "unknown"
        now = time.time()
        window_start = now - self.window_seconds
        queue = self._requests[client_ip]

        # Remove old entries
        while queue and queue[0] < window_start:
            queue.popleft()

        if len(queue) >= self.max_requests:
            return JSONResponse(
                status_code=429,
                content={"detail": "Too many requests. Please slow down.", "retry_after": self.window_seconds},
                headers={"Retry-After": str(self.window_seconds), "X-RateLimit-Limit": str(self.max_requests)},
            )

        queue.append(now)
        response = await call_next(request)
        response.headers["X-RateLimit-Limit"]     = str(self.max_requests)
        response.headers["X-RateLimit-Remaining"] = str(self.max_requests - len(queue))
        return response
