from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.repositories.user_repository import UserRepository
from app.models.user_model import User
from app.exceptions.custom import (BadRequestError, NotFoundError, ConflictError, UnauthorizedError)
from app.core.security import hash_password
from app.services.base_service import BaseService
from app.core.audit_log_decorator import audit_log
from app.services.email_verification_service import EmailVerificationService
import math
from app.core.security import verify_password
from app.core.image import save_image, delete_image
from fastapi import File, UploadFile



class UserService(BaseService):
    def __init__(self,db:Session ):
        super().__init__(db)
        self.repo = UserRepository(db)


    @audit_log("register_user", target_getter=lambda user: f"user:{user.id}")
    def register(self, username:str, email: str, password: str, actor_id:int = None) -> User:
        if not username or not email or not password:
            raise BadRequestError("All fields are required")

        existing_user = self.get_user_by_email(email)
        if existing_user:
            raise ConflictError("Email already exists")
        
        similar_username = self.get_user_by_username(username= username)
        
        if similar_username:
            return ConflictError("This username already exist.")

        try:
            hashed_password = hash_password(password)
            user = self.repo.create(username=username,email=email,hashed_password=hashed_password)
            user.is_verified = True   #****** will be deleted *****
            self.db.commit()
            self.db.refresh(user)

            # ********* will be uncomented ************
            # email_service = EmailVerificationService(self.db)

            # verification = email_service.create_token(user_id=user.id)

            # email_service.send_verification_email(to_email=user.email , token=verification.token )

            return user
        except IntegrityError:
            self.db.rollback()
            raise


    @audit_log("update_user", target_getter=lambda updated: f"user:{updated.id}")
    def update_user(self, actor_id:int ,username: str = None, bio:str = None, image: UploadFile | None = None, remove_image:bool = False):
        
        if not actor_id:
            raise BadRequestError("User id is required.")

        if username is None and bio is None and image is None and not remove_image:
         raise BadRequestError("At least one field is required to update.")
        

        updated_user  = self.repo.get_by_id(actor_id)

        if not updated_user :
            raise BadRequestError("User not found.")
        
        if username and username != updated_user .username:
            existing_user = self.repo.get_by_username(username=username)
            if existing_user:
                raise ConflictError("This username already exists.")
            
        new_image_path = updated_user.image

        if remove_image:
     
            if updated_user.image:
                delete_image(updated_user.image)

            new_image_path = None 
            self.repo.update_user_image_path(user_id=actor_id, image_path=new_image_path)


        elif image:  
       
            if updated_user.image:
                delete_image(updated_user.image)

 
            new_image_path = save_image(image)
            if not new_image_path:
                
                raise BadRequestError("Failed to save the new image.")
            else:
                 self.repo.update_user_image_path(user_id=actor_id, image_path=new_image_path)


        update_data = {}

        if username is not None and username != updated_user.username:
            update_data['username'] = username

        if bio is not None and bio != updated_user.bio:
            update_data['bio'] = bio


        updated = None
        if update_data: 
            updated = self.repo.update(updated_user, **update_data)


        if not updated:
        
            self.db.refresh(updated_user) 
            updated = updated_user


        try:
            
            self.db.commit()
            self.db.refresh(updated)

            return updated
        
        except Exception:
            self.db.rollback()
            raise



    @audit_log("make_admin" , target_getter=lambda new_admin: f"user:{new_admin.id}")
    def make_user_admin(self,username:str, email:str,actor_id:int = None):
        if not username or not email:
            raise BadRequestError("All fields are required")

        user = self.get_user_by_email(email)
        if not user:
            raise NotFoundError("User not found")

        if user.role == "admin":
            raise ConflictError("User already is admin")

        try:
            new_admin = self.repo.make_admin(username=username,email=email)
            self.db.commit()
            self.db.refresh(new_admin)
            return new_admin
        except Exception:
            self.db.rollback()
            raise




    def get_user_by_id(self, user_id:int) -> User:
        if not user_id:
            raise BadRequestError("User id is required")

        user = self.repo.get_by_id(user_id=user_id)

        return user if user else None
    
    def get_users(self):
        users = self.repo.users()
        return users if users else None
    

    def get_paginated(self, page:int = 1 , page_size:int = 10, suspension: bool | None = None) -> dict:
        if page < 1 or page_size < 1  :
            raise BadRequestError('page and page size must be greater than 0')
        
        offset = (page - 1) * page_size

        items , total = self.repo.get_paginated_users(limit=page_size, offset=offset,suspension=suspension)

        if not items :
            return{
            "items": [] ,
            "total": 0,
            "page": page,
            "page_size": page_size,
            "total_pages": 0,
            }

        total_pages = math.ceil(total / page_size) if total else 0

        return {
            "items": items ,
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": total_pages,
        }




    def get_user_by_email(self, email:str) -> User:
        if not email:
            raise BadRequestError("Email is required")

        user= self.repo.get_by_email(email=email)

        return user if user else None


    def get_user_by_username(self, username:str) -> User:
        if not username:
            raise BadRequestError("Username is required")
        user = self.repo.get_by_username(username=username)

        return user if user else None


    def get_all_users(self) -> list[User]:
        return self.repo.get_all()
    

    @audit_log("suspend_user" , target_getter=lambda user: f"user:{user.id}")
    def suspend_user(self, user_id: int,actor_id:int = None):
        if not user_id :
            raise BadRequestError("user id required")
        
        user = self.get_user_by_id(user_id)

        if not user:
            raise NotFoundError("user not found")
        
        if user.is_suspended :
            raise ConflictError("user already has been suspended.")
        
        try:
           self.repo.suspend(user = user)
           self.db.commit()
           self.db.refresh(user)
           return user

        except Exception:
            self.db.rollback()
            raise



    @audit_log("remove_suspension" , target_getter=lambda user: f"user:{user.id}")
    def un_suspend_user(self, user_id: int,actor_id:int = None):
        if not user_id :
            raise BadRequestError("user id required")
        
        
        user = self.get_user_by_id(user_id)

        if not user:
            raise NotFoundError("user not found")
        
        if not user.is_suspended :
            raise ConflictError("user is not suspended.")
        
        try:
           self.repo.un_suspend(user = user)
           self.db.commit()
           self.db.refresh(user)
           return user

        except Exception:
            self.db.rollback()
            raise


    @audit_log("suspend_all_users", target_getter=lambda result: "users: all_users")
    def suspend_all_users(self, actor_id: int, password:str):
        if not actor_id:
            raise BadRequestError("actor id required.")

        if not password:
            raise BadRequestError("password required")
        
        actor = self.get_user_by_id(user_id=actor_id)


        if not actor:
            raise NotFoundError("actor not found.")
        
        if actor.role != 'admin':
            raise UnauthorizedError("access denied.")
        
        if not verify_password(password, actor.hashed_password):
            raise BadRequestError("Invalid credentials")
        
        try:
            users = self.repo.suspend_all()

            self.db.commit()

            return users
        
        except Exception:
            self.db.rollback()
            raise

    @audit_log("suspend_all_users", target_getter=lambda result: "users: all_suspended_users")
    def un_suspend_all_users(self,actor_id:int):
        if not actor_id:
            raise BadRequestError("actor id required.")
        
        actor = self.get_user_by_id(user_id=actor_id)

        if not actor:
            raise NotFoundError("actor not found.")
        
        if actor.role != 'admin':
            raise UnauthorizedError("access denied.")
        
        try:
            users = self.repo.un_suspend_all()
            self.db.commit()

            return users
        
        except Exception:
            self.db.rollback()
            raise




    @audit_log("delete_user", target_getter=lambda user_id: f"user:{user_id}")
    def delete_user(self, user_id:int,current_user:User ,actor_id:int = None):
        if not user_id:
            raise BadRequestError("User id is required")
        if not current_user:
            raise UnauthorizedError('access denied.')
        
        if current_user.id != user_id or current_user.role != 'admin':
            raise UnauthorizedError("access denied.")

        user = self.get_user_by_id(user_id)

        if not user:
            raise NotFoundError("User not found")
        try:
            deleted_id = user.id
            self.repo.delete(user)
            self.db.commit()
            return deleted_id
        except Exception:
            self.db.rollback()
            raise


