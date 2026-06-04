from fastapi import APIRouter, Depends, Query
from app.dependencies.role_dependency import require_role
from app.schemas.audit_log_schema import PaginatedAuditLogResponse
from app.dependencies.audit_log_dependency import get_audit_log_service
from app.dependencies.user_dependency import get_user_service
from app.schemas.user_schema import MakeAdminRequest,CurrentUserResponse, GetUserResponse, SuspendRequest
from app.dependencies.current_user_dependency import get_current_user
from app.models.user_model import User
from app.dependencies.rate_limiter_dependency import user_rate_limiter
from datetime import datetime
from app.schemas.category_schema import CategoryResponse , CreateCategory, UpdateCategory
from app.dependencies.category_dependency import get_category_service





get_logs_rate_limiter = user_rate_limiter(prefix="get_users",limit= 100, window=60)
delete_log_rate_limiter = user_rate_limiter(prefix="delete_post",limit= 10, window=60)
make_admin_rate_limiter = user_rate_limiter(prefix="delete_post",limit= 7, window=60)
suspension_rate_limiter = user_rate_limiter(prefix="delete_post",limit= 10, window=60)

suspension_for_all_rate_limiter = user_rate_limiter(prefix="delete_post",limit= 5, window=60)




router = APIRouter(prefix="/admin", tags=["Admin"], dependencies=[Depends(require_role("admin"))] )





@router.get("/audit-logs", response_model=PaginatedAuditLogResponse , status_code=200, dependencies=[Depends(get_logs_rate_limiter)])
def get_audit_logs(actor_id:int | None = Query(None),
                   page:int = Query(1, ge= 1),
                   page_size:int = Query(10, ge= 1, le= 100),
                   start_date: datetime | None = None,
                   end_date: datetime | None = None,
                   audit_service = Depends(get_audit_log_service)
):
    return audit_service.get_audit_logs(actor_id=actor_id, page=page, page_size=page_size, start_date= start_date, end_date= end_date)






@router.patch("/suspend-all", response_model=list[GetUserResponse],status_code=200, dependencies=[Depends(suspension_for_all_rate_limiter)])
def suspend_all( data:SuspendRequest ,service = Depends(get_user_service), current_user : User = Depends(get_current_user)):
    return service.suspend_all_users(actor_id= current_user.id, password = data.password)



@router.patch("/un-suspend-all", response_model=list[GetUserResponse],status_code=200, dependencies=[Depends(suspension_for_all_rate_limiter)])
def un_suspend_all(service = Depends(get_user_service), current_user : User = Depends(get_current_user)):
    return service.un_suspend_all_users(actor_id= current_user.id)




@router.post("/create-category", response_model=CategoryResponse, status_code=201)
def create_category(data : CreateCategory, service = Depends(get_category_service),current_user : User = Depends(get_current_user)):
    return service.create_category(name = data.name , slug = data.slug, actor_id = current_user.id)



@router.put("/update-category", response_model=CategoryResponse, status_code=200)
def update_category(data: UpdateCategory, service = Depends(get_category_service),current_user : User = Depends(get_current_user)):
    return service.update_category(category_id= data.id, name= data.name , slug = data.slug, actor_id= current_user.id)



@router.delete("/delete-category/{category_id}",status_code=204)
def delete_category(category_id: int, service = Depends(get_category_service), current_user : User = Depends(get_current_user)):
    return service.delete_category(category_id= category_id, actor_id= current_user.id)





@router.delete("/audit-logs/{audit_id}/delete", status_code=204, dependencies=[Depends(delete_log_rate_limiter)])
def delete_audit(audit_id:int, audit_service = Depends(get_audit_log_service)):
    return audit_service.delete_audit(audit_id)





@router.patch("/user/make-admin",response_model=CurrentUserResponse ,status_code=201, dependencies=[Depends(make_admin_rate_limiter)])
def make_admin(data: MakeAdminRequest, user_service = Depends(get_user_service),current_user : User = Depends(get_current_user)):
    return user_service.make_admin(username=data.username, email= data.email, actor_id = current_user.id)



@router.patch("/users/{user_id}/suspend", response_model=GetUserResponse, status_code=201, dependencies=[Depends(suspension_rate_limiter)])
def suspend_user(user_id,  service = Depends(get_user_service),current_user : User = Depends(get_current_user)):
    return service.suspend_user(user_id = user_id, actor_id = current_user.id)


@router.patch("/users/{user_id}/un-suspend", response_model=GetUserResponse, status_code=201, dependencies=[Depends(suspension_rate_limiter)])
def un_suspend_user(user_id,  service = Depends(get_user_service),current_user : User = Depends(get_current_user)):
    return service.un_suspend_user(user_id = user_id, actor_id = current_user.id)

