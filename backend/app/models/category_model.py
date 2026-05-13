from __future__ import annotations
from typing import TYPE_CHECKING
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import Integer, String

from app.models.base_model import Base
from app.models.post_category_table import post_categories

if TYPE_CHECKING:
    from app.models.post_model import Post




class Category(Base):
    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False, unique=True)
    slug: Mapped[str] = mapped_column(String(120), nullable=False, unique=True)

    posts: Mapped[list["Post"]] = relationship(
        secondary=post_categories,
        back_populates="categories"
    )
