from pydantic import BaseModel
from datetime import datetime



class CreatePost(BaseModel):
    title: str
    content: str
    image: str | None = None


class AuthorResponse(BaseModel):
    id: int
    username: str
    bio: str | None

    class Config:
        orm_mode = True


class PostResponse(BaseModel):
    id: int
    title: str
    content: str
    author_id: int
    created_at: datetime
    updated_at: datetime | None = None
    image: str | None
    author: AuthorResponse

    class Config:
        from_attributes = True



class PaginatedPostResponse(BaseModel):
    items: list[PostResponse]
    total: int
    page: int
    page_size: int
    total_pages: int