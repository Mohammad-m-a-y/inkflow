from sqlalchemy.orm import  Session 
from app.models.category_model import Category
from app.models.post_category_table import post_categories
from sqlalchemy import func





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
        

        def get_by_ids(self, ids: list[int]):
            return self.db.query(Category).filter(Category.id.in_(ids)).all()


        def get_by_slug(self, slug: str) -> Category | None:
            return self.db.query(Category).filter(Category.slug == slug).first()
        
        def get_by_name(self, name: str) -> Category | None:
            return self.db.query(Category).filter(Category.name == name).first()
        

        def get_all(self):
 
            posts_count = func.count(post_categories.c.post_id).label("posts_count")


            query = (
                self.db.query(
                    Category,
                    posts_count
                )
                .outerjoin(
                    post_categories,
                    Category.id == post_categories.c.category_id
                )
                .group_by(Category.id)
                .order_by(Category.name.asc())
            )

            results = query.all()

            categories_with_count = []
            for cat, count in results:
                categories_with_count.append({
                    "id": cat.id,
                    "name": cat.name,
                    "slug": cat.slug,
                    "posts_count": count
                })

            return categories_with_count

        def update(self, category: Category, **kwargs) -> Category:
            for key, value in kwargs.items():
                setattr(category, key, value)
            # self.db.flush()
            return category

        def delete(self, category: Category):
            self.db.delete(category)