from app.services.base_service import BaseService
from app.repositories.comment_repository import CommentRepository
from app.models.comment_model import Comment
from app.exceptions.custom import (ForbiddenError, BadRequestError, NotFoundError, UnauthorizedError, ConflictError)
from app.repositories.post_repository import PostRepository
from app.core.audit_log_decorator import audit_log




class CommentService(BaseService):

    def __init__(self, db):
        super().__init__(db)
        self.repo = CommentRepository(db)
        self.post_repo = PostRepository(db)



    @audit_log("create_comment", target_getter=lambda comment: f"comment_id: {comment.id}")
    def create_comment(self , user, post_id: int, content: str, parent_id: int | None) -> Comment:

        if not user:
            raise UnauthorizedError("you are not logged in")
        
        if not user.is_verified:
            raise ForbiddenError("email verification required")
        
        if user.is_suspended:
            raise ForbiddenError("your account has been suspended")
        
        if post_id is None:
            raise BadRequestError("post id required")
        
        if not content.strip() :
            raise BadRequestError("content cannot be empty")
        
        post = self.post_repo.get_by_id(post_id=post_id)

        if not post:
            raise NotFoundError("post not found")
        
        if parent_id is not None:
            parent = self.repo.get_by_id(comment_id= parent_id)

            if not parent:
                raise NotFoundError("parent comment not found")
            
            if parent.is_deleted:
                raise BadRequestError("cannot reply to deleted comment")
            
            if parent.parent_id is not None:
                raise BadRequestError("only one level of replies allowed")
            
        
        try:
            comment = self.repo.create(
                user_id = user.id,
                post_id = post_id,
                content = content,
                parent_id = parent_id
            )

            self.db.commit()
            self.db.refresh(comment)

            return comment
        

        except Exception:
            self.db.rollback()
            raise




    @audit_log("update_comment", target_getter=lambda comment: f"comment_id: {comment.id}")
    def update_comment(self , user , comment_id: int, content: str):
        if comment_id is None:
            raise BadRequestError("comment id required")
        
        if not content.strip():
            raise BadRequestError("content cannot be empty")
        
        if not user:
            raise UnauthorizedError("you are not logged in")
        
        if not user.is_verified:
            raise ForbiddenError("email verification required")
        
        if user.is_suspended:
            raise ForbiddenError("your account has been suspended")

        comment = self.repo.get_by_id(comment_id= comment_id)

        if not comment:
            raise NotFoundError("comment not found")
        
        if comment.user_id != user.id:
            raise ForbiddenError("you cannot edit this comment")
        
        if comment.is_deleted:
            raise BadRequestError("cannot edit deleted comment")
        

        try:
            self.repo.update(comment=comment , content= content)
            self.db.commit()
            self.db.refresh(comment)

            return comment
        
        except Exception:
            self.db.rollback()
            raise


    

    @audit_log("delete_comment", target_getter=lambda comment: f"comment_id: {comment.id}")
    def delete_comment(self,user ,comment_id:int):

        if not user:
            raise UnauthorizedError("you are not logged in")
        
        if not user.is_verified:
            raise ForbiddenError("email verification required")
        
        if user.is_suspended:
            raise ForbiddenError("your account has been suspended")
        
        if comment_id is None:
            raise BadRequestError("comment id required")
        
        comment = self.repo.get_by_id(comment_id=comment_id)


        if not comment:
            raise NotFoundError("comment not found")
        
        if comment.user_id != user.id and user.role != "admin":
            raise ForbiddenError("you cannot delete this comment")
        
        if comment.is_deleted:
            raise ConflictError("comment already has been deleted")
        

        try:
            self.repo.soft_delete(comment=comment)
            self.db.commit()
            self.db.refresh(comment)

            return comment
        
        except Exception:
            self.db.rollback()
            raise


    

    def get_post_comments(self, post_id: int, limit: int =10, offset:int = 0 ) -> dict:

        if post_id is None:
            raise BadRequestError("post id required")
        
        post = self.post_repo.get_by_id(post_id=post_id)
        if not post:
            raise NotFoundError("post not found")
        
        parents = self.repo.get_post_parents(post_id=post_id, limit= limit, offset= offset)

        if not parents:
            return {
            "items": [],
            "total": 0,
            "limit": limit,
            "offset": offset
        }

        parent_ids = [p.id for p in parents]

        replies = self.repo.get_replies_for_parents(parent_ids=parent_ids)

        reply_map = {}

        # if parent id not in reply_map add it then add reply to the list
        # else just add reply to the list
        for reply in replies:
            reply_map.setdefault(reply.parent_id, []).append(reply)

            
        for parent in parents:
            parent.replies = reply_map.get(parent.id, [])


        total_count = self.repo.count_post_parents(post_id=post_id)

        return{
            "items": parents,
            "total": total_count,
            "limit": limit,
            "offset": offset
        }
    


