import math
from sqlalchemy.orm import Session
from app.exceptions.custom import (BadRequestError, NotFoundError)
from app.repositories.audit_log_repository import AuditRepository
from app.services.base_service import BaseService
from datetime import datetime





class AuditLogService(BaseService):
    def __init__(self,db:Session):
        super().__init__(db)
        self.audit_repo = AuditRepository(db)


    def create_audit_log(self, action: str,  actor_id:int = None , target:str = None, ip_address:str = None):
        if not action:
            raise BadRequestError("action is required")

        try:
            audit = self.audit_repo.create(
                actor_id=actor_id,
                action=action,
                target=target,
                ip_address=ip_address
            )

            self.audit_repo.db.commit()
            self.audit_repo.db.refresh(audit)
            return audit

        except Exception:
            self.audit_repo.db.rollback()
            raise


    def get_audit_logs(self, actor_id:int = None, page:int = 1 , page_size:int = 10,
                         start_date: datetime | None = None, end_date: datetime | None = None
                         ):
        
        if page < 1 or page_size < 1  :
            raise BadRequestError('page and page size must be greater than 0')

        offset = (page - 1) * page_size


        if isinstance(start_date, str):
            try:
                start_date = datetime.fromisoformat(start_date)
            except ValueError:
                raise BadRequestError("Invalid start_date format. Please use YYYY-MM-DD HH:MM:SS or similar ISO format.")
        if isinstance(end_date, str):
            try:
                end_date = datetime.fromisoformat(end_date)
            except ValueError:
                raise BadRequestError("Invalid end_date format. Please use YYYY-MM-DD HH:MM:SS or similar ISO format.")



        items , total = self.audit_repo.get_logs(
            actor_id=actor_id,
            offset=offset,
            limit=page_size,
            start_date=start_date,
            end_date=end_date
        )

        total_pages = math.ceil(total / page_size) if total else 0

        return {
            "items": items,
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": total_pages
        }



    def get_audit_by_id(self, audit_id:int):
        if not audit_id:
            raise BadRequestError("audit_id is required")

        audit = self.audit_repo.get_by_id(audit_id= audit_id)

        return audit


    def delete_audit_log(self, adit_id:int):
        if not adit_id:
            raise BadRequestError("adit_id is required")

        audit_log = self.get_audit_by_id(audit_id=adit_id)
        if not audit_log:
            raise NotFoundError("audit_id not found")

        return self.audit_repo.delete(audit_log)
