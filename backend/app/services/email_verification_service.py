from app.services.base_service import BaseService
from app.core.audit_log_decorator import audit_log
from sqlalchemy.orm import Session
from app.repositories.email_ver_token_repository import EmailVerificationRepository
from app.repositories.user_repository import UserRepository
import secrets
from datetime import datetime , timedelta, timezone
from app.exceptions.custom import (BadRequestError, NotFoundError, ConflictError)
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.core.config import get_settings

settings =get_settings()





class EmailVerificationService(BaseService):
    def __init__(self, db: Session):
        super().__init__(db)
        self.repo = EmailVerificationRepository(db)
        self.user_repo = UserRepository(db)
  


    @audit_log("create_email_verification_token", target_getter= lambda verification: f"email_verification_token: {verification.id}")
    def create_token(self , user_id:int,actor_id:int = None):
        if user_id is None:
            raise BadRequestError("user id is required")

        token = secrets.token_urlsafe(32)

        try:
            verification = self.repo.create(
                token= token,
                user_id = user_id,
                expires_at = datetime.now(timezone.utc) + timedelta(minutes=settings.EMAIL_VERIFICATION_TOKEN_EXPIRE_MINUTES)
            )
            self.db.commit()
            self.db.refresh(verification)

            return verification
        except Exception:
            self.db.rollback()
            raise


    #@audit_log("verify_email", target_getter= lambda user: f"user: {user.id}") 
    def verify_email(self, token:str):
        if not token:
            raise BadRequestError("token is required")
        
        record = self.repo.get_by_token(token=token)

        if not record:
            raise NotFoundError("token not found")
        
        user = record.user

        if user.is_verified:
            return {
                "success": True,
                "message": "Email already verified"
            }
        
        if record.is_used:
            raise ConflictError("token have been used")


        if record.expires_at < datetime.now(timezone.utc):
            raise BadRequestError("token expired")

        try:
            user.is_verified = True
            record.is_used = True

            self.db.commit()
            return {
                "success": True,
                "message": "Email verified successfully"
            }
        
        except Exception:
            self.db.rollback()
            raise 

    #====== audit log ======
    def send_verification_email(self, to_email: str, token: str):

        verification_link = f"{settings.FRONTEND_URL}/verify-email?token={token}"

        subject = "Verify your email"
        body = f"""
        Welcome to InkFlow!

        Please click the link below to verify your email:

        {verification_link}

        This link expires in 30 minutes.
        """

        msg = MIMEMultipart()
        msg["From"] = settings.SMTP_FROM
        msg["To"] = to_email
        msg["Subject"] = subject
        msg.attach(MIMEText(body, "plain"))

        try:
            server = smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT)
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASS)
            server.sendmail(settings.SMTP_FROM, to_email, msg.as_string())
            server.quit()
        except Exception:
                
            raise



    def resend_email(self, email:str):
        if not email:
            raise BadRequestError("email is required")
        
        user = self.user_repo.get_by_email(email=email)

        # similar massages for more security
        if not user:
            return{"message": "a verification link has been sent to your email"}
        
        if user.is_verified :
            return{"message": "a verification link has been sent to your email"}
        
        try:
        
            self.repo.invalidate_tokens(user_id=user.id)

            new_token = self.create_token(user_id=user.id, actor_id=user.id)

            self.send_verification_email(to_email=user.email , token=new_token.token)

            # create_token dose the commit
            return{"message": "a verification link has been sent to your email"}
        except Exception:
            self.db.rollback()
            raise




        
         


