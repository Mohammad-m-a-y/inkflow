from contextvars import ContextVar
from fastapi import Depends
from app.dependencies.current_user_dependency import get_current_user 
from app.models.user_model import User
 

current_actor_id = ContextVar("current_actor_id", default=None)


async def get_user_and_set_context(user: User = Depends(get_current_user)):

    if user and user.id:
        current_actor_id.set(user.id)
    return user

 
   
def get_user_and_set_context_sync(user: User = Depends(get_current_user)):
    if user and user.id:
        current_actor_id.set(user.id)
    return user