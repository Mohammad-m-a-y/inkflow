from pydantic import BaseModel , EmailStr , Field
from datetime import datetime


class RegisterRequest(BaseModel):
    username: str
    email: EmailStr
    password: str = Field(... , min_length=8 , max_length=72)



class LoginRequest(BaseModel):
    identifier: str
    password: str = Field(... , min_length=8 , max_length=72, repr=False)



class CurrentUserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr
    created_at: datetime
    updated_at: datetime | None
    is_suspended: bool
    role: str
    bio: str | None
    image: str | None

    class Config:
        from_attributes = True



class GetUserResponse(BaseModel):
    id: int
    username: str
    created_at:datetime
    is_suspended: bool
    bio: str | None
    image: str | None
    updated_at: datetime | None

    class Config:

        from_attributes = True


class PaginatedPostResponse(BaseModel):
    items: list[GetUserResponse]
    total: int
    page: int
    page_size: int
    total_pages: int




class UpdateUser(BaseModel):
    id: int
    username : str | None 
    email: EmailStr
    created_at: datetime
    is_suspended: bool
    role: str
    bio : str | None 
    image : str | None 
    updated_at: datetime | None


class MakeAdminRequest(BaseModel):
    username: str
    email: EmailStr


class SuspendRequest(BaseModel):
  password: str