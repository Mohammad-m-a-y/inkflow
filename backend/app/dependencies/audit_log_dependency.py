from sqlalchemy.orm import Session

from app.db.session import get_db
from fastapi import Depends
from app.services.audit_log_service import AuditLogService




def get_audit_log_service(db: Session = Depends(get_db)):
    return AuditLogService(db)