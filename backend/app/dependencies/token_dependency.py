from fastapi import Depends
from sqlalchemy.orm import Session
from app.services.refresh_token_service import RefreshTokenService
from app.db.session import get_db



def get_token_service(db: Session= Depends(get_db)) -> RefreshTokenService:
    return RefreshTokenService(db)


