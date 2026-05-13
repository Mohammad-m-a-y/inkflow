from sqlalchemy.orm import Session
from fastapi import Depends
from app.db.session import get_db
from app.services.category_service import CategoryService





def get_category_service(db: Session = Depends(get_db)):
    return CategoryService(db)


