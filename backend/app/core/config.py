from pydantic_settings import BaseSettings , SettingsConfigDict
from functools import lru_cache



class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        case_sensitive=True
    )

    # app
    APP_NAME: str = "TodoApp"
    ENV: str = "development"
    DEBUG: bool = False

    # database
    DATABASE_URL: str = 'postgresql://postgres:1984@localhost:5432/inkflow_db'

    # security
    SECRET_KEY: str = 'super-secret-key-change-me'
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    EMAIL_VERIFICATION_TOKEN_EXPIRE_MINUTES: int = 30

    FRONTEND_URL:str = "http://localhost:5173"

    SMTP_HOST: str
    SMTP_PORT: str
    SMTP_USER: str
    SMTP_PASS: str
    SMTP_FROM: str





@lru_cache
def get_settings() -> Settings:
    return Settings()