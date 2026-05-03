from app.models.refresh_token_model import RefreshToken
from sqlalchemy.orm import Session



class RefreshTokenRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, **kwargs) -> RefreshToken:
        refresh_token = RefreshToken(**kwargs)
        self.db.add(refresh_token)
        return refresh_token


    def get_by_token(self, token: str) -> RefreshToken | None:
        return self.db.query(RefreshToken).filter(RefreshToken.token == token, RefreshToken.is_revoked== False).first()


    def revoke_token(self,refresh_token: RefreshToken) -> None:
        refresh_token.is_revoked = True


    def revoke_all_for_user(self,user_id):
        refresh_tokens = self.db.query(RefreshToken).filter(RefreshToken.user_id == user_id , RefreshToken.is_revoked==False).all()
        for refresh_token in refresh_tokens:
            refresh_token.is_revoked = True

        return refresh_tokens
