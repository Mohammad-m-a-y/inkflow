from fastapi import APIRouter, Depends
from app.schemas.user_schema import RegisterRequest, CurrentUserResponse, LoginRequest
from app.dependencies.user_dependency import get_user_service
from app.schemas.token_schemas import TokenResponse , RefreshRequest
from app.dependencies.token_dependency import get_token_service
from app.dependencies.rate_limiter_dependency import ip_rate_limiter , user_rate_limiter
from app.dependencies.email_dependency import get_email_verification_service
from app.schemas.email_verify_scema import EmailVerificationResponse  ,ResnedVerificationRequest




#====== endpoint rate limiters ============

login_rate_limiter = ip_rate_limiter(prefix="login",limit= 5 , window=60)
register_rate_limiter = ip_rate_limiter(prefix="register",limit= 3, window=60)
refresh_token_rate_limiter = user_rate_limiter(prefix="refresh",limit= 10, window=60)
logout_rate_limiter = user_rate_limiter(prefix="logout",limit= 20, window=60)
verify_rate_limiter = user_rate_limiter(prefix="verify_email", limit=5 , window=60)
resend_verification_limiter = user_rate_limiter(prefix="resend_verification", limit=3 , window= 300)

#==========================================


router = APIRouter(prefix="/auth", tags=["Auth"])




@router.post("/register", response_model=CurrentUserResponse,dependencies=[Depends(register_rate_limiter)] ,status_code=201)
def register(data: RegisterRequest ,user_service = Depends(get_user_service)):
    return user_service.register(
        username=data.username,
        email=data.email,
        password=data.password
    )



@router.get("/verify-email",response_model=EmailVerificationResponse,dependencies=[Depends(verify_rate_limiter)] ,status_code=200)
def verify(token:str, service =Depends(get_email_verification_service)):
    return service.verify_email(token = token)






@router.post("resend-verification",dependencies=[Depends(resend_verification_limiter)] ,status_code=200)
def resend_verification(data: ResnedVerificationRequest, service = Depends(get_email_verification_service)):
    return service.resend_email(email = data.email)



@router.post('/login',response_model=TokenResponse,dependencies=[Depends(login_rate_limiter)] ,status_code=200)
def login(data: LoginRequest, token_service = Depends(get_token_service)):

    return token_service.login(
        identifier= data.identifier,
        password=data.password
    )



@router.post("/refresh", response_model=TokenResponse,dependencies=[Depends(refresh_token_rate_limiter)] ,status_code=200)
def refresh(data: RefreshRequest, token_service = Depends(get_token_service)):

    return token_service.validate_and_rotate(
        token_str=data.refresh_token
    )



@router.post("/logout",dependencies=[Depends(logout_rate_limiter)] ,status_code=200)
def logout(data: RefreshRequest, token_service = Depends(get_token_service) ):
    return token_service.logout(
        refresh_token=data.refresh_token
    )





# ===== test =====
from app.core.redis_file import redis_client

@router.get("/redis-test")
def redis_test():
    redis_client.set("hello", "world")
    value = redis_client.get("hello")
    return {"value": value}