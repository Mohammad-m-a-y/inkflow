from __future__ import annotations
from datetime import datetime, timezone
from app.models.base_model import Base
from sqlalchemy.orm import mapped_column,Mapped, relationship
from sqlalchemy import (Integer , String , DateTime , Boolean,func)
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from app.models.post_model import Post
    from app.models.refresh_token_model import RefreshToken
    from app.models.email_verification_token import EmailVerificationToken
    from app.models.comment_model import Comment


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    username: Mapped[str] = mapped_column(String(50), nullable=False, unique=True)
    email: Mapped[str] = mapped_column(String(50), nullable=False, unique=True)
    hashed_password: Mapped[str] = mapped_column(String, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), onupdate=lambda: datetime.now(timezone.utc), default=datetime.now(timezone.utc))
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False , nullable=False)
    is_suspended: Mapped[bool] = mapped_column(Boolean, default=False , nullable=False)
    role: Mapped[str] = mapped_column(String, default='user', nullable=False)

    bio: Mapped[str | None] = mapped_column(String(500), nullable=True)
    image: Mapped[str | None] = mapped_column(String(255), nullable=True)


    posts:Mapped[list["Post"]] = relationship(back_populates="author" , cascade="all, delete-orphan")
    refresh_tokens:Mapped[list["RefreshToken"]] = relationship(back_populates="user",cascade="all, delete-orphan")
    email_verification_token: Mapped[list["EmailVerificationToken"]] = relationship(back_populates="user" , cascade="all, delete-orphan")
    comments: Mapped[list["Comment"]] = relationship(back_populates="author", cascade= "all, delete-orphan")
