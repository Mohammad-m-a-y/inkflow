from fastapi import Depends
from app.dependencies.session_dependency import get_db
from app.services.comment_service import CommentService
from sqlalchemy.orm import Session




def get_comment_service(db: Session = Depends(get_db)):
    return CommentService(db)


