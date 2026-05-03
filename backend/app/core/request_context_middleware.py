from starlette.middleware.base import BaseHTTPMiddleware
from fastapi import Request
from app.core.request_context import current_actor_id, current_ip


class RequestContextMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):


        if request.client:
            current_ip.set(request.client.host)
        else:
            current_ip.set(None)

        # user = getattr(request.state, "user", None)

        # if user:
        #     current_actor_id.set(user.id)
        # else:
        #     current_actor_id.set(None)
 
        response = await call_next(request)
        return response
    