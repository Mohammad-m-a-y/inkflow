from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional


class CommentBase(BaseModel):
    content: str = Field(..., min_length=1 , max_length=2000)



class CommentCreate(CommentBase):
    parent_id: Optional[int] = None


class CommentUpdate(BaseModel):
     content: str = Field(..., min_length=1 , max_length=2000)



class CommentResponse(BaseModel):
    id: int
    user_id: int
    post_id: int
    parent_id: Optional[int]
    content: str
    is_deleted: bool
    created_at: datetime
    replies: List["CommentResponse"] = []
    


    class Config:
        from_attributes = True





class PaginatedComments(BaseModel):
    items: List[CommentResponse]
    total: int
    limit: int
    offset: int





CommentResponse.model_rebuild()
