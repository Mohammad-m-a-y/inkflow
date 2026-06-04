from fastapi import APIRouter, Depends, Query, File, UploadFile, Form  
from app.models import User
from app.schemas.post_schema import PostResponse, PaginatedPostResponse, AddOrRemoveCategoriesToPost  
from app.dependencies.current_user_dependency import get_current_user
from app.dependencies.post_dependency import get_post_service
from app.dependencies.role_dependency import require_role
from app.dependencies.rate_limiter_dependency import user_rate_limiter , ip_rate_limiter
from app.schemas.comment_schema import CommentCreate, CommentResponse, PaginatedComments
from app.dependencies.comment_dependency import get_comment_service
from datetime import datetime
from app.dependencies.category_dependency import get_category_service
from app.schemas.category_schema import GetAllCategoriesResponse
from typing import List, Optional




#===== endpoint rate limiters ========

create_post_rate_limiter = user_rate_limiter(prefix="create_post",limit= 10, window=60)
update_post_rate_limiter = user_rate_limiter(prefix="update_post",limit= 20, window=60)
delete_post_rate_limiter = user_rate_limiter(prefix="delete_post",limit= 10, window=60)
get_posts_rate_limiter = ip_rate_limiter(prefix="get_posts",limit= 100, window=60)
get_single_post_rate_limiter = ip_rate_limiter(prefix="get_single_post",limit= 60, window=60)
search_post_rate_limiter = ip_rate_limiter(prefix="search_post",limit= 100, window=60)

create_comment_rate_limiter = user_rate_limiter(prefix="create_comment", limit= 10, window=60)
get_post_comments_rate_limiter = ip_rate_limiter(prefix="get_post_comments", limit=100, window=60)


#=====================================



router = APIRouter(prefix="/posts", tags=["Posts"])



@router.post("/create", response_model=PostResponse,dependencies=[Depends(create_post_rate_limiter)] ,status_code=201)
def create_post(
    title: str = Form(...),
    content: str = Form(...),
    image: UploadFile | None = File(None),
    category_ids: list[int] | None = Form(None),
    current_user: User = Depends(get_current_user),
    post_service = Depends(get_post_service)
):
    

    return post_service.create_post(
        title=title,
        content=content,
        actor_id = current_user.id,
        image = image,
        category_ids = category_ids
    )





@router.get("/", response_model=PaginatedPostResponse, dependencies=[Depends(get_posts_rate_limiter)], status_code=200)
def get_posts(
    page: int = Query(1, ge=1),  
    page_size: int = Query(10, ge=1, le=100),  
    start_date: Optional[datetime] = Query(None),  
    end_date: Optional[datetime] = Query(None), 
    category_ids: Optional[List[int]] = Query(None),  
    author_id: Optional[int] = Query(None), 
    post_service = Depends(get_post_service)
):
    print("*" * 200)
    print("CATEGORY IDS:", category_ids) 
    print("START DATE:", start_date)
    print("END DATE:", end_date)
    print("*" * 200)
    return post_service.get_paginated(
        page=page,
        page_size=page_size,
        author_id=author_id,
        start_date=start_date,
        end_date=end_date,
        category_ids=category_ids
    )



# @router.get("/", response_model=PaginatedPostResponse, dependencies=[Depends(get_posts_rate_limiter)] ,status_code=200)
# def get_posts(page: int = Form(1 , ge=1), page_size: int = Form(10, ge=1, le=100),
#               start_date: datetime | None = Form(None), end_date: datetime | None = Form(None),category_ids: list[int] | None= Form(None),
#               author_id: int | None = Form(None), post_service = Depends(get_post_service)
#               ):
    

#     return post_service.get_paginated(
#         page=page,
#         page_size=page_size,
#         author_id=author_id,
#         start_date=start_date,
#         end_date=end_date,
#         category_ids=category_ids
#     )




@router.get("/search", response_model=PaginatedPostResponse, status_code=200, dependencies=[Depends(search_post_rate_limiter)]) 
def search_posts_endpoint(
    query: str = Query(..., description="The search query for posts"),
    page: int = Query(1, ge=1),  
    page_size: int = Query(10, ge=1, le=100),
    post_service = Depends(get_post_service)
):
    return post_service.search_post(query=query, page=page, page_size=page_size )





@router.get("/categories", response_model=GetAllCategoriesResponse, status_code=200)
def get_categories(service=Depends(get_category_service)):
    return service.get_all_categories()





@router.get("/{post_id}", response_model=PostResponse, dependencies=[Depends(get_single_post_rate_limiter)] ,status_code=200)
def get_single_post(post_id: int, post_service = Depends(get_post_service)):

    post_service.increment_post_view(post_id= post_id)
    
    return post_service.get_post_by_id(post_id)




@router.put("/{post_id}", response_model=PostResponse, status_code=200,
            dependencies=[Depends(update_post_rate_limiter)]
)
def update(
    post_id:int , 
    title: str = Form(...),
    content: str = Form(...),
    remove_image: bool = Form(False),
    image: UploadFile | None = File(None) , 
    current_user: User = Depends(get_current_user), 
    post_service = Depends(get_post_service) 
):
    

    return post_service.update_post(
        post_id=post_id,
        title=title,
        content=content,
        image = image,
        current_user = current_user,
        actor_id = current_user.id,
        remove_image = remove_image
    )




@router.delete("/{post_id}",  status_code=204,
               dependencies= [Depends(require_role("user","admin")) , Depends(delete_post_rate_limiter)]
               )
def delete_post(post_id : int, current_user: User = Depends(get_current_user),post_service = Depends(get_post_service) ):
    return post_service.delete_post(
        post_id=post_id,
        current_user = current_user,
        actor_id = current_user.id
    )




@router.put("/{post_id}/categories", response_model=PostResponse, status_code=200)
def sync_categories(
    post_id: int,
    data: AddOrRemoveCategoriesToPost,
    service=Depends(get_post_service),
    current_user: User = Depends(get_current_user)
):
    return service.sync_post_categories(
        post_id=post_id,
        category_ids=data.category_ids,
        user=current_user
    )


#================================
#========== comments ============


@router.post("/{post_id}/comments", response_model=CommentResponse,dependencies=[Depends(create_comment_rate_limiter)] ,status_code=201)
def create_comment(post_id: int, data: CommentCreate, service = Depends(get_comment_service),
                   current_user: User =Depends(get_current_user)
                   ):
    
    return service.create_comment(
        user = current_user,
        post_id = post_id,
        content = data.content,
        parent_id = data.parent_id
    )



@router.get("/{post_id}/comments", response_model= PaginatedComments, dependencies=[Depends(get_post_comments_rate_limiter)],status_code=200)
def get_post_comments(post_id: int, limit: int = 10, offset: int = 0,service = Depends(get_comment_service)):
    return service.get_post_comments(
        post_id= post_id,
        limit= limit,
        offset= offset
    )


