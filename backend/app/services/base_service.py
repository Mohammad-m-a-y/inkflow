from sqlalchemy.orm import Session
from app.repositories.audit_log_repository import AuditRepository


class BaseService:
    def __init__(self,db:Session ):
        self.db = db
        self.audit_repo = AuditRepository(db)