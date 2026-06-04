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
    slug : str
    posts_count: int | None = None

    class Config:
        from_attributes = True




class GetAllCategoriesResponse(BaseModel):
    items: list[CategoryResponse]

    class Config:
        from_attributes = True