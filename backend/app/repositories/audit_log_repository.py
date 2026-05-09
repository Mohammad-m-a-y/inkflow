from sqlalchemy.orm import Session
from app.models.audit_log import AuditLog
from datetime import datetime





class AuditRepository:

    def __init__(self, db: Session):
        self.db = db

    def create(self,
               *,
               actor_id: int | None,
               action: str,
               target: str | None,
               ip_address: str | None) -> AuditLog:

        audit = AuditLog(
            actor_id=actor_id,
            action=action,
            target=target,
            ip_address=ip_address
        )

        self.db.add(audit)
        return audit



    def get_logs(self,limit:int, offset: int, actor_id:int | None = None,
                 start_date: datetime | None = None, end_date: datetime | None = None
                 ):
        
        base_query=self.db.query(AuditLog)


        if actor_id is not None:
            base_query = base_query.filter(AuditLog.actor_id == actor_id)

        if start_date and end_date:
            base_query = base_query.filter(AuditLog.created_at.between(start_date, end_date))
        elif start_date:
            base_query = base_query.filter(AuditLog.created_at >= start_date)
        elif end_date:
            base_query = base_query.filter(AuditLog.created_at <= end_date)


        total = base_query.order_by(None).count()

        items = (
            base_query.
            order_by(AuditLog.created_at.desc()).
            offset(offset).
            limit(limit).
            all()
        )

        return items , total


    def get_by_id(self, audit_id: int) -> AuditLog | None:
        return self.db.query(AuditLog).filter(AuditLog.id == audit_id).first()


    def delete(self, audit_log : AuditLog) -> None:
        self.db.delete(audit_log)




