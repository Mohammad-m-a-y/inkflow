from pydantic import BaseModel
from datetime import datetime





class AuditLogResponse(BaseModel):
    id: int
    actor_id: int | None
    action: str
    target: str | None
    ip_address: str | None
    created_at: datetime

    class Config:
        from_attribute = True



class PaginatedAuditLogResponse(BaseModel):
    items : list[AuditLogResponse]
    total: int
    page: int
    page_size: int
    total_pages: int