from sqlalchemy.orm import Session
from app.models.email_verification_token import EmailVerificationToken




class EmailVerificationRepository:
    def __init__(self, db:Session):
        self.db= db


    def create(self, **kwargs) -> EmailVerificationToken:
        token = EmailVerificationToken(**kwargs)
        self.db.add(token)
        return token
    

    def get_by_token(self , token:str) -> EmailVerificationToken | None:
        return self.db.query(EmailVerificationToken).filter(EmailVerificationToken.token == token).first()
    


    def invalidate_tokens(self , user_id: int):
        tokens = self.db.query(EmailVerificationToken).filter(
            EmailVerificationToken.user_id == user_id ,
            EmailVerificationToken.is_used == False
            ).all()

        for token in tokens:
            token.is_used = True

        return tokens