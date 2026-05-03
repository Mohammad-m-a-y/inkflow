import psycopg
from app.core.config import get_settings

settings = get_settings()

def get_connection():
    return psycopg.connect(settings.DATABASE_URL)



