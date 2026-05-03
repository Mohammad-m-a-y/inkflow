from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.dependencies.comment_dependency import get_comment_service
from app.schemas.comment_schema import (CommentResponse, CommentCreate)
from app.dependencies.current_user_dependency import get_current_user
from app.models.user_model import User
from app.dependencies.rate_limiter_dependency import user_rate_limiter 




#===== endpoint rate limiters ========

update_comment_rate_limiter = user_rate_limiter(prefix="update_comment",limit= 20, window=60)
delete_comment_rate_limiter = user_rate_limiter(prefix="delete_comment",limit= 10, window=60)




#=====================================


router = APIRouter(prefix="/comments", tags=["Comments"])





@router.put("/{comment_id}", response_model=CommentResponse,dependencies=[Depends(update_comment_rate_limiter)] ,status_code=201)
def update_comment(comment_id: int, data: CommentCreate,current_user: User = Depends(get_current_user),
                   service = Depends(get_comment_service)
                   ):
    
    return service.update_comment(
        user = current_user,
        comment_id = comment_id,
        content = data.content
    )






@router.delete("/{comment_id}", response_model= CommentResponse, dependencies=[Depends(delete_comment_rate_limiter)] , status_code=200)
def delete_comment(comment_id: int, current_user: User = Depends(get_current_user), service = Depends(get_comment_service)):
    return service.delete_comment(
        user = current_user,
        comment_id = comment_id
    )