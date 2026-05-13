 # app/services/category_service.py
from sqlalchemy.orm import Session
from app.repositories.category_repository import CategoryRepository
from app.models.category_model import Category
from app.exceptions import BadRequestError, NotFoundError  
from app.repositories.post_repository import PostRepository
from app.services.base_service import BaseService
from app.core.audit_log_decorator import audit_log



class CategoryService(BaseService):  
    def __init__(self, db: Session):
        super().__init__(db) 
        self.db = db
        self.repo = CategoryRepository(db)

    @audit_log("create_category", target_getter= lambda category:f"category: {category.id}")
    def create_category(self, name: str, slug: str, actor_id :int) -> Category:

        if not name or not slug:
            raise BadRequestError('Category name and slug are required')
 
        if self.repo.get_by_slug(slug):
            raise BadRequestError(f"Category with slug '{slug}' already exists")
        
        if self.repo.get_by_name(name):
            raise BadRequestError(f"Category with name '{name}' already exists")

        try:
            category = self.repo.create(name=name, slug=slug)
            self.db.commit()
            self.db.refresh(category)
            return category
        except Exception as e:
            self.db.rollback()
            raise Exception(f"Failed to create category: {e}")
        

    def get_category_by_id(self, category_id: int) -> Category:
        if not category_id:
            raise BadRequestError('category_id is required')

        category = self.repo.get_by_id(category_id)
        if not category:
            raise NotFoundError('Category not found')
        return category
    

    # must be changed
    def get_all_categories(self) -> tuple[list[Category], int]:
        categories = self.repo.get_all() 
        total = len(categories) 
        return categories, total

    @audit_log("update_category", target_getter= lambda updated_category:f"category: {updated_category.id}")
    def update_category(self, category_id: int,actor_id :int, **kwargs) -> Category:
        category = self.get_category_by_id(category_id) 
          
        if 'slug' in kwargs and kwargs['slug'] != category.slug:
            if self.repo.get_by_slug(kwargs['slug']):
                raise BadRequestError(f"Category with slug '{kwargs['slug']}' already exists")
            
        if 'name' in kwargs and kwargs['name'] != category.name:
            if self.repo.get_by_name(kwargs['name']):
                raise BadRequestError(f"Category with name '{kwargs['name']}' already exists")

        try:
            updated_category = self.repo.update(category, **kwargs)
            self.db.commit()
            self.db.refresh(updated_category)
            return updated_category
        except Exception as e:
            self.db.rollback()
            raise Exception(f"Failed to update category: {e}")
        


    @audit_log("delete_category", target_getter= lambda category:f"category: {category.id}")
    def delete_category(self, category_id: int, actor_id:int) -> None:
        category = self.get_category_by_id(category_id)

        try:
            self.repo.delete(category)
            self.db.commit()
        except Exception as e:
            self.db.rollback()
            raise Exception(f"Failed to delete category: {e}")
        

    
 
    #========= connection between posts and categories========
    #=========================================================
    def add_category_to_post(self, post_id: int, category_ids: list[int]):
 
        if not category_ids:
            raise BadRequestError("category_ids required")
        

        post_repo = PostRepository(self.db)
        post = post_repo.get_by_id(post_id)

        if not post:
            raise NotFoundError(f"Post with id {post_id} not found")

        for cat_id in set(category_ids):
            category = self.repo.get_by_id(cat_id)

            if not category:
                raise NotFoundError(f"Category with id {cat_id} not found")

            if category not in post.categories:
                post.categories.append(category)

        try:
            self.db.commit()
            self.db.refresh(post)
            return post
        except Exception as e:
            self.db.rollback()
            raise Exception(f"Failed to add category to post: {e}") 



    def remove_category_from_post(self, post_id: int,  category_ids: list[int]):
            
        if not category_ids:
            raise BadRequestError("category_ids required")
    
        post_repo = PostRepository(self.db)
        post = post_repo.get_by_id(post_id)

        if not post:
            raise NotFoundError(f"Post with id {post_id} not found")
        


        for cat_id in set(category_ids):
            category = self.repo.get_by_id(cat_id)

            if not category:
                raise NotFoundError(f"Category with id {cat_id} not found")
                
            if category in post.categories:
                post.categories.remove(category)


        try:
               
            self.db.commit()
            self.db.refresh(post)
            return post
        except Exception as e:
            self.db.rollback()
            raise Exception(f"Failed to remove category from post: {e}")
