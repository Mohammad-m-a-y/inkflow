from fastapi import Depends, APIRouter , Query, File, UploadFile, Form
from app.schemas.user_schema import CurrentUserResponse ,GetUserResponse,PaginatedPostResponse, UpdateUser
from app.dependencies.current_user_dependency import get_current_user
from app.models.user_model import User
from app.dependencies.user_dependency import get_user_service
from app.dependencies.rate_limiter_dependency import user_rate_limiter , ip_rate_limiter



read_current_user_rate_limiter = user_rate_limiter(prefix="read_current_user",limit= 100, window=60)
get_users_rate_limiter = ip_rate_limiter(prefix="get_users",limit= 100, window=60)
delete_user_rate_limiter = user_rate_limiter(prefix="delete_post",limit= 10, window=60)
get_single_user_rate_limiter = ip_rate_limiter(prefix="get_single_post",limit= 60, window=60)


router = APIRouter(prefix="/users" , tags=["Users"])



@router.get("/me", response_model=CurrentUserResponse, status_code=200, dependencies=[Depends(read_current_user_rate_limiter)])
def read_current_user(current_user : User = Depends(get_current_user)):
    return current_user




@router.put('/me/update', response_model=CurrentUserResponse, status_code=201)
def update(
    username: str | None = Form(None),
    bio: str | None =  Form(None),
    remove_image: bool = Form(False),
    image: UploadFile | None = File(None) , 
    current_user: User = Depends(get_current_user), 
    service = Depends(get_user_service) 
    ):

    return service.update_user(
        actor_id = current_user.id,
        username = username,
        bio = bio,
        image = image,
        remove_image = remove_image
    )




@router.get("/paginated", response_model=PaginatedPostResponse, status_code=200, dependencies=[Depends(get_users_rate_limiter)])
def get_paginated_users(page: int = Query(1 , ge=1), page_size: int = Query(10, ge=1, le=100),suspension: bool | None = Query(None), service = Depends(get_user_service)):
    return service.get_paginated(page_size= page_size, page= page,suspension=suspension)



@router.get("/", response_model=list[GetUserResponse], status_code=200,  dependencies=[Depends(get_users_rate_limiter)])
def get_users(service = Depends(get_user_service)):
    return service.get_users()




@router.get("/{user_id}" ,response_model=GetUserResponse, status_code=200,  dependencies=[Depends(get_single_user_rate_limiter)] )
def get_single_user(user_id:int, service = Depends(get_user_service)):
    return service.get_user_by_id(
        user_id= user_id
    )




@router.delete("/delete/{user_id}", status_code=204, dependencies=[Depends(delete_user_rate_limiter)])
def delete_user(user_id:int , user_service = Depends(get_user_service), current_user : User = Depends(get_current_user)):
    return user_service.delete_user(user_id = user_id, current_user = current_user, actor_id = current_user.id )


