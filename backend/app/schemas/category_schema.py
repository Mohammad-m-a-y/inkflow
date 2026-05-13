from pydantic import BaseModel








class CreateCategory(BaseModel):
    name : str
    slug : str



class UpdateCategory(BaseModel):
    id: int
    name: str | None
    slug: str | None


class CategoryResponse(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True