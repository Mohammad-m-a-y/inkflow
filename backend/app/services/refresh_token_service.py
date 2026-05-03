from app.core.audit_log_decorator import audit_log
from app.core.security import verify_password
from app.repositories.refresh_token_repository import RefreshTokenRepository
from app.repositories.user_repository import UserRepository
from sqlalchemy.orm import Session
from app.core.jwt import create_refresh_token , decode_token , create_access_token
from app.core.config import get_settings
from app.exceptions.custom import BadRequestError, UnauthorizedError, NotFoundError, ConflictError
from datetime import datetime , timezone, timedelta
from app.services.base_service import BaseService




settings = get_settings()


class RefreshTokenService(BaseService):
    def __init__(self,db:Session):
        super().__init__(db)
        self.repo = RefreshTokenRepository(db)
        self.user_repo = UserRepository(db)



    @audit_log("create_refresh_token", target_getter= lambda refresh_token: f"refresh_token: {refresh_token.id}")
    def create_token(self,user_id:int, actor_id:int = None):
        if not user_id:
            raise BadRequestError('user_id is required')

        self.revoke_all_tokens(user_id=user_id)

        expires_at = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)

        token = create_refresh_token(data = {"sub": str(user_id), "exp": expires_at})


        try:
            refresh_token = self.repo.create( token= token, user_id=user_id, expires_at=expires_at, is_revoked=False)
            self.db.commit()
            self.db.refresh(refresh_token)
            return refresh_token
        except Exception:
            self.db.rollback()
            raise

    @audit_log("revoke_all_refresh_tokens_for_user", target_getter=lambda user: f"user: {user.id}")
    def revoke_all_tokens(self,user_id:int):
        if not user_id:
            raise BadRequestError('user_id is required')

        user = self.user_repo.get_by_id(user_id= user_id)
        if not user:
            raise NotFoundError('user not found')

        try:
            revoked = user
            self.repo.revoke_all_for_user(user_id = user_id)
            self.db.commit()
            return revoked
        except Exception:
            self.db.rollback()
            raise


    @audit_log("revoke_refresh_token", target_getter= lambda token:f"refresh_token: {token.id}")
    def revoke_refresh(self,refresh_token:str):
        if not refresh_token:
            raise BadRequestError('refresh_token is required')

        token = self.get_by_token(token=refresh_token)
        if not token:
            raise NotFoundError('token not found')

        if token.is_revoked :
            raise ConflictError('token is already revoked')

        if token.expires_at < datetime.now(timezone.utc):
            raise UnauthorizedError('token has expired')

        try:
            self.repo.revoke_token(refresh_token=token)
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise




    def get_by_token(self,token:str):
        if not token:
            raise BadRequestError('token is required')
        try:
            token= self.repo.get_by_token(token=token)

            return token if token else None

        except Exception:
            raise


    @audit_log("validate_and_rotate_refresh_token", target_getter= lambda refresh_token: f"refresh_token: {refresh_token.id}")
    def validate_and_rotate(self, token_str:str):
        if not token_str:
            raise BadRequestError('token_str is required')

        payload = decode_token(token_str)

        if not payload:
            raise UnauthorizedError("Invalid token")

        if payload.get("type") != "refresh":
            raise UnauthorizedError("Invalid token")

        user_id = payload.get("sub")
        if not user_id:
            raise UnauthorizedError("Invalid token payload")

        refresh_token = self.get_by_token(token_str)

        if not refresh_token:
            raise NotFoundError('Invalid token')

        if refresh_token.expires_at < datetime.now(timezone.utc):
            raise UnauthorizedError("Token expired")

        if refresh_token.is_revoked:
            raise UnauthorizedError("Token revoked")

        try:
            refresh_token.is_revoked = True

            new_refresh= self.create_token(user_id= int(user_id), actor_id=int(user_id))
            new_access_token = create_access_token(data={"sub": str(user_id)})

            self.db.commit()
            return {
                "access_token": new_access_token,
                "refresh_token": new_refresh.token,
            }

        except Exception:
            self.db.rollback()
            raise



    def logout(self, refresh_token: str):
        if not refresh_token:
            raise BadRequestError("Refresh token required")

        self.revoke_refresh(refresh_token=refresh_token)
        return {"message": "Successfully logged out"}




    def login(self, identifier:str, password: str):
        if not identifier or not password:
            raise BadRequestError("All fields are required")

        if "@" in identifier:
            user= self.user_repo.get_by_email(email=identifier)

        else:
            user = self.user_repo.get_by_username(username=identifier)


        if not user:
            raise BadRequestError("Invalid credentials")
        
        if not user.is_verified:
            raise UnauthorizedError("Please verify your email")
        
        if user.is_suspended:
            raise UnauthorizedError("your account has been suspended!")


        if not verify_password(password, user.hashed_password):
            raise BadRequestError("Invalid credentials")

        access_token = create_access_token(data={"sub": str(user.id)})
        refresh_token_obj = self.create_token(user_id=user.id, actor_id=user.id)


        return {"access_token": access_token, "refresh_token": refresh_token_obj.token , "token_type": "bearer"}



