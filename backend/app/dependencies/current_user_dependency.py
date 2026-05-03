from fastapi import Depends , Request
from fastapi.security import OAuth2PasswordBearer
from app.core.jwt import decode_token
from app.exceptions.custom import UnauthorizedError
from app.services.user_service import UserService
from app.dependencies.user_dependency import get_user_service
from app.core.request_context import current_actor_id



oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def get_current_user(request: Request,
                     token: str = Depends(oauth2_scheme),
                     service : UserService = Depends(get_user_service)
                     ):

    payload = decode_token(token)

    if not payload:
        raise UnauthorizedError("Invalid token")

    if payload.get("type") != "access":
        raise UnauthorizedError("Invalid token payload")

    user_id = payload.get("sub")
    if not user_id:
        raise UnauthorizedError("Invalid token payload")


    user = service.get_user_by_id(user_id= int(user_id))

    current_actor_id.set(user.id)

    return user






# from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

# security = HTTPBearer()

# def get_current_user(
#     request: Request,
#     credentials: HTTPAuthorizationCredentials = Depends(security),
#     service: UserService = Depends(get_user_service)
# ):
#     token = credentials.credentials

#     payload = decode_token(token)

#     if not payload:
#         raise UnauthorizedError("Invalid token")

#     if payload.get("type") != "access":
#         raise UnauthorizedError("Invalid token payload")

#     user_id = payload.get("sub")
#     if not user_id:
#         raise UnauthorizedError("Invalid token payload")

#     user = service.get_user_by_id(user_id=int(user_id))

#     current_actor_id.set(user_id)
#     current_ip.set(request.client.host if request.client else None)

#     return user
