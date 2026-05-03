from app.services.email_verification_service import EmailVerificationService
from fastapi import Depends
from app.db.session import get_db
from sqlalchemy.orm import Session



def get_email_verification_service(db: Session = Depends(get_db)):
    return EmailVerificationService(db)