from fastapi import Request, Depends
from app.core.rate_limiter import RateLimiter
from app.dependencies.current_user_dependency import get_current_user


def ip_rate_limiter(prefix:str, limit:int, window:int):
    limiter = RateLimiter(prefix= prefix,limit= limit, window_seconds=window)

    def dependency(request: Request):
        ip = request.client.host if request.client else "unknown"
        limiter.check(ip)

    return dependency




def user_rate_limiter(prefix:str, limit:int, window:int):
    limiter = RateLimiter(prefix= prefix,limit= limit, window_seconds=window)

    def dependency(user = Depends(get_current_user)):
        limiter.check(str(user.id))

    return dependency