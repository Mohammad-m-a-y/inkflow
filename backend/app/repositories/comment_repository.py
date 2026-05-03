from sqlalchemy.orm import Session
from app.models.comment_model import Comment
from sqlalchemy import select, func




class CommentRepository:

    def __init__(self, db: Session):
        self.db = db


    def create(self,**kwargs) -> Comment:
        comment = Comment(**kwargs)
        self.db.add(comment)
        return comment
    


    def get_by_id(self, comment_id: int) -> Comment | None:
        return self.db.get(Comment , comment_id)
    

    def get_post_parents(self, post_id: int, limit: int = 10, offset: int = 0) -> list[Comment]:
        stmt = (
            select(Comment)
            .where(
                Comment.post_id == post_id,
                Comment.parent_id.is_(None),
                Comment.is_deleted == False,
            )
            .order_by(Comment.created_at.asc())
            .limit(limit)
            .offset(offset)
        )

        return list(self.db.scalars(stmt).all())
    


    def get_replies_for_parents(self, parent_ids: list[int]) -> list[Comment]:
        stmt = (
            select(Comment)
            .where(
                Comment.parent_id.in_(parent_ids),
                Comment.is_deleted == False,
                )
            .order_by(Comment.created_at.asc())
        )

        return list(self.db.scalars(stmt).all())


    def soft_delete(self, comment: Comment) -> None:
        comment.is_deleted = True





    def update(self,  comment: Comment, content: str) -> None:
        comment.content = content




    def count_post_parents(self, post_id: int) -> int:
        stmt = (
            select(func.count()).
            select_from(Comment).
            where(
                Comment.post_id == post_id,
                Comment.parent_id.is_(None,),
                Comment.is_deleted == False,
            )
        )

        return self.db.scalar(stmt)
    


    