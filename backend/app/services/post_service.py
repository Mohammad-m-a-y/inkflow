from app.exceptions.custom import (BadRequestError, NotFoundError, UnauthorizedError, ForbiddenError)
from app.models import User
from app.repositories.user_repository import UserRepository
from app.repositories.post_repository import PostRepository
from sqlalchemy.orm import Session
import math
from app.services.base_service import BaseService
from app.core.audit_log_decorator import audit_log
from app.core.image import save_image, delete_image
from fastapi import File, UploadFile
from datetime import datetime
from app.repositories.category_repository import CategoryRepository




class PostService(BaseService):
    def __init__(self , db:Session):
        super().__init__(db)
        self.repo = PostRepository(db)
        self.user_repo = UserRepository(db)
        self.cat_repo = CategoryRepository(db)


    @audit_log("create_post", target_getter= lambda post:f"post: {post.id}")
    def create_post(self,title: str, content: str, actor_id:int, image: UploadFile | None = None,category_ids: list[int] | None = None):

        if not title or not content or not actor_id:
            raise BadRequestError('title , content and author id are required')

        user = self.user_repo.get_by_id(user_id=actor_id)
        if not user:
            raise NotFoundError('author not found')
        
        image_path = None
        if image:
            image_path = save_image(image)


        try:
            post = self.repo.create(title=title, content=content, author_id=actor_id, image = image_path )

            if category_ids is not None:
                category_ids = list(set(category_ids))
                categories = self.cat_repo.get_by_ids(category_ids)

                if len(categories) != len(category_ids):
                    raise NotFoundError("One or more categories not found")

                post.categories.extend(categories)

            self.db.commit()
            self.db.refresh(post)
            return post
        except Exception:
            self.db.rollback()
            raise



    def increment_post_view(self, post_id: int):
        if not post_id:
            raise BadRequestError('post_id is required')

        post = self.repo.get_by_id(post_id=post_id)
        if not post:
            raise NotFoundError('post not found')
    
        try:
            updated = self.repo.view(post_id=post_id)
            
            self.db.commit()
            self.db.refresh(updated)
            return updated
        
        except Exception:
            self.db.rollback()
            raise Exception("Failed to update post views")




    def get_post_by_id(self, post_id: int):
        if not post_id :
            raise BadRequestError('post_id is are required')

        post= self.repo.get_by_id(post_id=post_id)
        if not post:
            raise NotFoundError('post not found')
        return post


    def get_paginated(self, page:int = 1 , page_size:int = 10, author_id:int | None = None,
                      start_date: datetime | None = None, end_date: datetime | None = None,category_ids: list[int]= None
                      ) -> dict:
        

        if page < 1 or page_size < 1  :
            raise BadRequestError('page and page size must be greater than 0')

        if author_id is not None :
            author = self.user_repo.get_by_id(user_id=author_id)

            if not author:
                raise NotFoundError('author not found')

        offset = (page - 1) * page_size


        # if isinstance(start_date, str):
        #     try:
        #         start_date = datetime.fromisoformat(start_date)
        #     except ValueError:
        #         raise BadRequestError("Invalid start_date format. Please use YYYY-MM-DD HH:MM:SS or similar ISO format.")
        # if isinstance(end_date, str):
        #     try:
        #         end_date = datetime.fromisoformat(end_date)
        #     except ValueError:
        #         raise BadRequestError("Invalid end_date format. Please use YYYY-MM-DD HH:MM:SS or similar ISO format.")



        items , total = self.repo.get_paginated_posts(
            author_id=author_id, 
            limit=page_size, 
            offset=offset, 
            start_date=start_date,
            end_date=end_date, 
            category_ids = category_ids
            )
        
        if not items :
            return{
            "items": [],
            "total": 0,
            "page": page,
            "page_size": page_size,
            "total_pages": 0,
            }


        total_pages = math.ceil(total / page_size) if total else 0

        return {
            "items": items,
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": total_pages,
        }


    @audit_log("update_post", target_getter=lambda updated: f"post: {updated.id}")
    def update_post(self, post_id: int, title: str, content: str, current_user: User,remove_image:bool = False, image: UploadFile | None = None, actor_id:int =None):
        if not title and not content and not image :
            raise BadRequestError('All fields can not be empty')
        
        if not post_id:
            raise BadRequestError('Post id required')

        if not current_user:
            raise UnauthorizedError("Unauthorized access")

        post = self.get_post_by_id(post_id=post_id)

        if not post:
            raise NotFoundError('post not found')

        if post.author_id != current_user.id:
            raise ForbiddenError("Forbidden access")
        
        image_path = post.image


        if remove_image:
     
            if post.image:
                delete_image(post.image)

            image_path = None 
            self.repo.update_post_image_path(post_id=post.id, image_path=image_path)

        elif image:  
       
            if post.image:
                delete_image(post.image)

            new_image_path = save_image(image)

            if not new_image_path:
                raise BadRequestError("Failed to save the new image.")
            else:
                self.repo.update_post_image_path(post_id=post.id, image_path=new_image_path)


        update_data = {}
        if title:
            update_data['title'] = title

        if content:
            update_data['content'] = content


        updated = None
        if update_data: 
            updated = self.repo.update(post=post, **update_data)

        
        if not updated:
        
            self.db.refresh(post) 
            updated = post

        
        try:

            self.db.commit()
            self.db.refresh(updated)
            return updated
        
        except Exception:
            self.db.rollback()
            raise




    def sync_post_categories(self, post_id: int, category_ids: list[int], user: User):

        if category_ids is None:
            raise BadRequestError("category_ids required")

        if not user:
            raise UnauthorizedError('access denied')

        post = self.repo.get_by_id(post_id)

        if not post:
            raise NotFoundError(f"Post with id {post_id} not found")
    
        if user.id != post.author_id:
            raise UnauthorizedError("access denied")

   
        category_ids = list(set(category_ids))
 
        categories = self.cat_repo.get_by_ids(category_ids)
        if len(categories) != len(category_ids):
            raise NotFoundError("One or more categories not found")

 
        current_categories = {c.id: c for c in post.categories}

 
        desired_categories = {c.id: c for c in categories}
 
        for cat_id, category in current_categories.items():
            if cat_id not in desired_categories:
                post.categories.remove(category)

 
        for cat_id, category in desired_categories.items():
            if cat_id not in current_categories:
                post.categories.append(category)

        try:
            self.db.commit()
            self.db.refresh(post)
            return post
        except Exception as e:
            self.db.rollback()
            raise Exception(f"Failed to sync categories: {e}")





    @audit_log("delete_post", target_getter=lambda post_id : f"post: {post_id}")
    def delete_post(self, post_id: int, current_user: User,actor_id:int = None):
        if not post_id :
            raise BadRequestError('post_id is required')
        if not current_user :
            raise UnauthorizedError("unauthorized access")

        post = self.get_post_by_id(post_id=post_id)
        if post.author_id != current_user.id and current_user.role != 'admin':
            raise ForbiddenError("Forbidden access")

        try:
            deleted_id = post.id
            self.repo.delete(post=post)
            self.db.commit()
            return deleted_id
        except Exception:
            self.db.rollback()
            raise


    
    def search_post(self, query: str, page: int = 1, page_size: int = 10) -> dict:
        """
        Searches for posts based on a query string and returns paginated results.
        """
        if not query:

            return {
                "items": [],
                "total": 0,
                "page": page,
                "page_size": page_size,
                "total_pages": 0,
            }
        

        items, total = self.repo.search(query=query, limit=page_size, offset=page)

        if not items and total == 0: 
            return {
                "items": [],
                "total": 0,
                "page": page,
                "page_size": page_size,
                "total_pages": 0,
            }

        total_pages = math.ceil(total / page_size) if total else 0


        return {
            "items": items, 
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": total_pages,
        }

        







