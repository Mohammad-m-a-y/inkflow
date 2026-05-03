from datetime import datetime
from sqlalchemy import String, DateTime, func, Integer
from sqlalchemy.orm import mapped_column, Mapped
from app.models.base_model import Base





class AuditLog(Base):
    __tablename__ = 'audit_logs'

    id: Mapped[int] = mapped_column(primary_key=True)
    actor_id: Mapped[int] = mapped_column(Integer, nullable=True)
    action: Mapped[str]= mapped_column(String(50), nullable=False)
    target: Mapped[str] = mapped_column(String(100), nullable=True)
    ip_address: Mapped[str] = mapped_column(String(45), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime,server_default=func.now())