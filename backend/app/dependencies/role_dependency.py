from fastapi import Depends
from app.dependencies.current_user_dependency import get_current_user
from app.exceptions.custom import UnauthorizedError


def require_role(*allowed_role: str):

    def role_checker(current_user= Depends(get_current_user)):
        if current_user.role not in allowed_role:
            raise UnauthorizedError("You do not have permission to access this resource")

        return current_user
    return role_checker