from sqlalchemy.orm import  Session , joinedload
from app.models.post_model import Post
from sqlalchemy import or_, and_,case 
from fuzzywuzzy  import process
from datetime import datetime
from app.models.post_category_table import post_categories





class PostRepository:
    def __init__(self,db:Session):
        self.db = db


    def create(self, **kwargs) -> Post:
        post = Post(**kwargs)
        self.db.add(post)

        return post

    def get_by_id(self, post_id: int ) -> Post | None:
        return self.db.query(Post).filter(Post.id == post_id).options(joinedload(Post.author) , joinedload(Post.categories)).first()


    def get_paginated_posts(self , limit:int, offset: int, author_id:int | None = None, category_ids: list[int]= None, 
                            start_date: datetime | None = None, end_date: datetime | None = None
                            ):
        
        base_query = self.db.query(Post).options(joinedload(Post.author) , joinedload(Post.categories))

        if author_id is not None :
            base_query = base_query.filter(Post.author_id == author_id)

        if start_date and end_date:
            base_query = base_query.filter(Post.created_at.between(start_date, end_date))
        elif start_date:
            base_query = base_query.filter(Post.created_at >= start_date)
        elif end_date:
            base_query = base_query.filter(Post.created_at <= end_date)


        if category_ids is not None:

            sub_query = (
                self.db.query(post_categories.c.post_id) 
                .filter(post_categories.c.category_id.in_(category_ids))
                .distinct() 
            )
            base_query = base_query.filter(Post.id.in_(sub_query))


        total = base_query.order_by(None).count()

        items = (
            base_query.
            order_by(Post.created_at.desc()).
            offset(offset).
            limit(limit).
            all()
        )

        return items, total
    

    def view(self, post_id:int) -> Post:
        post = self.db.query(Post).filter(Post.id == post_id).first()

        post.view += 1

        return post


    def update(self, post: Post, **kwargs) -> Post:
        for key, value in kwargs.items():
            setattr(post, key, value)

        return post

    
    def update_post_image_path(self, post_id: int, image_path: str | None):
        post = self.db.query(Post).filter(Post.id == post_id).first()
        if post:
            post.image = image_path
            self.db.flush()
         
        return post 


    def delete(self , post : Post) -> None:
        self.db.delete(post)



    def search(self, query: str, limit: int = 10, offset: int = 0) -> tuple[list['Post'], int]:
        
        all_posts_data = self.db.query(Post.id, Post.title).all()
        if not all_posts_data:
            return [], 0
        post_titles = {post.id: post.title for post in all_posts_data}

        scored_posts_data = []
        similarity_threshold = 50

        for post_id, title in post_titles.items():
            if title:

                score = process.fuzz.partial_ratio(query, title)
                if score >= similarity_threshold:
                    scored_posts_data.append((score, post_id))
 

        scored_posts_data.sort(key=lambda x: x[0], reverse=True)

        total = len(scored_posts_data)

        if total == 0:
            return [], 0

        start_index = offset
        end_index = offset + limit
        ids_to_fetch_for_page = [post_id for score, post_id in scored_posts_data[start_index:end_index]]

        if not ids_to_fetch_for_page:
            return [], total

        items_unsorted = self.db.query(Post).filter(Post.id.in_(ids_to_fetch_for_page)).all()

  
        id_to_score_map = {post_id: score for score, post_id in scored_posts_data if post_id in ids_to_fetch_for_page}

        items = sorted(items_unsorted, key=lambda post: id_to_score_map.get(post.id, -1), reverse=True)

        return items, total