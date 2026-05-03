from sqlalchemy.orm import  Session
from app.models.user_model import User



class UserRepository:

    def __init__(self, db: Session):
        self.db = db

    def create(self ,**kwargs) -> User:
        user = User(**kwargs)
        self.db.add(user)
        return user


    def make_admin(self,username:str , email: str):
        user = self.db.query(User).filter(User.username == username , User.email == email).first()
        user.role = 'admin'
        return user


    def get_by_id(self,user_id: int) -> User | None:
        return self.db.query(User).filter(User.id == user_id).first()
    

    def users(self):
        return self.db.query(User)
    

    def get_paginated_users(self, limit:int, offset: int, suspension:bool | None = None):
        base_query= self.db.query(User)

        if (suspension == True):
            base_query = base_query.filter(User.is_suspended == True)

        if (suspension == False):
            base_query = base_query.filter(User.is_suspended == False)

        total = base_query.order_by(None).count()

        items = (
            base_query.
            order_by(User.created_at.desc()).
            offset(offset).
            limit(limit).
            all()
        )

        return items, total
    
    


    def get_by_email(self,email: str) -> User | None:
        return self.db.query(User).filter(User.email == email).first()


    def get_by_username(self,username: str) -> User | None:
        return self.db.query(User).filter(User.username == username).first()


    def get_all(self) -> list[User]:
        return self.db.query(User).all()


    def update(self, user: User, **kwargs) -> User:
        for key, value in kwargs.items():
            setattr(user, key, value)

        return user
    

    def update_user_image_path(self, user_id: int, image_path: str | None):
        user = self.db.query(User).filter(User.id == user_id).first()
        if user:
            user.image = image_path
            self.db.flush()
         
        return user 
    

    def suspend(self, user: User) -> User:
 
        user.is_suspended = True

        return user
    

    def un_suspend(self, user: User) -> User:
 
        user.is_suspended = False

        return user
    

    def suspend_all(self):
        self.db.query(User).filter(User.role != 'admin', User.is_suspended == False).update({User.is_suspended: True}, synchronize_session=False)
        self.db.flush()  
  
        suspended_users = self.db.query(User).filter(User.role != 'admin', User.is_suspended == True).all()
        return suspended_users
    


    def un_suspend_all(self):
        self.db.query(User).filter( User.role != 'admin',User.is_suspended == True).update({User.is_suspended: False},synchronize_session=False)
        self.db.flush()

        users = self.db.query(User).filter(User.role != 'admin', User.is_suspended == False).all()

        return users



    def delete(self, user: User) -> None:
        self.db.delete(user)





