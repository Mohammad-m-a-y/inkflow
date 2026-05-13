from __future__ import annotations
from datetime import datetime
from app.models.base_model import Base
from sqlalchemy.orm import mapped_column,Mapped, relationship
from sqlalchemy import (Integer, String, DateTime, func, ForeignKey)
from typing import TYPE_CHECKING
from app.models.post_category_table import post_categories


if TYPE_CHECKING:
    from app.models.user_model import User
    from app.models.comment_model import Comment
    from app.models.category_model import Category



class Post(Base):
    __tablename__ = 'posts'

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    content: Mapped[str] = mapped_column(String, nullable=False)
    author_id: Mapped[int] = mapped_column(Integer, ForeignKey('users.id',ondelete='CASCADE'), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime | None] = mapped_column(DateTime, onupdate=func.now())

    image: Mapped[str | None] = mapped_column(String(255), nullable=True)
    view: Mapped[int] = mapped_column(Integer, nullable=False, server_default="0")

    author: Mapped["User"] = relationship(back_populates="posts")
    comments: Mapped[list["Comment"]] = relationship(back_populates="post", cascade= "all, delete-orphan")

    
    categories: Mapped[list["Category"]] = relationship(
        secondary=post_categories,
        back_populates="posts"
    )