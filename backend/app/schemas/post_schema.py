from pydantic import BaseModel , Field
from datetime import datetime
from typing import List, Optional
from fastapi import  Query 


class CreatePost(BaseModel):
    title: str
    content: str
    image: str | None = None


class AuthorResponse(BaseModel):
    id: int
    username: str
    bio: str | None

    class Config:
        from_attributes = True

class CategoryResponse(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True


class PostResponse(BaseModel):
    id: int
    title: str
    content: str
    author_id: int
    created_at: datetime
    updated_at: datetime | None = None
    image: str | None
    author: AuthorResponse
    categories : list[CategoryResponse]

    class Config:
        from_attributes = True



class PaginatedPostResponse(BaseModel):
    items: list[PostResponse]
    total: int
    page: int
    page_size: int
    total_pages: int



class PostQuery(BaseModel):
    page: int = Query(1, ge=1)
    page_size: int = Query(10, ge=1, le=100)
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    category_ids: Optional[List[int]] = None
    author_id: Optional[int] = None




class AddOrRemoveCategoriesToPost(BaseModel):
    category_ids: List[int] = Field(..., example=[1, 5, 10])