from app.core.redis_file import redis_client
from app.exceptions.custom import TooManyRequestsError



class RateLimiter:
    def __init__(self, prefix:str, limit:int, window_seconds:int):
        self.prefix = prefix
        self.limit = limit
        self.window_seconds = window_seconds

    def _build_key(self, identifier: str) -> str:
        return f"rate_limit:{self.prefix}:{identifier}"


    def check(self, identifier: str):
        key = self._build_key(identifier)

        current = redis_client.incr(key)

        if current == 1:
            redis_client.expire(key, self.window_seconds)

        if current > self.limit:
            raise TooManyRequestsError("Too many requests")