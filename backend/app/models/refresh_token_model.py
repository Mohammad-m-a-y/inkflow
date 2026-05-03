from __future__ import annotations
from datetime import datetime
from app.models.base_model import Base
from sqlalchemy.orm import mapped_column,Mapped, relationship
from sqlalchemy import (Integer, String, DateTime, func, ForeignKey)
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from app.models.user_model import User




class RefreshToken(Base):
    __tablename__ = "refresh_tokens"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    token: Mapped[str] = mapped_column(String, unique=True, nullable=False)

    is_revoked: Mapped[bool] = mapped_column(
        default=False
    )

    expires_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    user: Mapped["User"] = relationship(back_populates="refresh_tokens")


