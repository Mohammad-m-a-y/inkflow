from sqlalchemy.orm import Session
from app.services.post_service import PostService
from fastapi import Depends
from app.db.session import get_db




def get_post_service(db: Session = Depends(get_db)):
    return PostService(db)