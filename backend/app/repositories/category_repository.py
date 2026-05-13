from sqlalchemy.orm import  Session 
from app.models.category_model import Category





class CategoryRepository:
        def __init__(self, db: Session):
            self.db = db

        def create(self, **kwargs) -> Category:
            category = Category(**kwargs)
            self.db.add(category)
            # self.db.flush() # اگه لازم شد و بعد commit
            return category
        

        def get_by_id(self, category_id: int) -> Category | None:
            return self.db.query(Category).filter(Category.id == category_id).first()

        def get_by_slug(self, slug: str) -> Category | None:
            return self.db.query(Category).filter(Category.slug == slug).first()
        
        def get_by_name(self, name: str) -> Category | None:
            return self.db.query(Category).filter(Category.name == name).first()
        

        def get_all(self) -> list[Category]:
 
            return self.db.query(Category).order_by(Category.name.asc()).all()

        def update(self, category: Category, **kwargs) -> Category:
            for key, value in kwargs.items():
                setattr(category, key, value)
            # self.db.flush()
            return category

        def delete(self, category: Category):
            self.db.delete(category)