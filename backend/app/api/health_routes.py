from fastapi import APIRouter
from app.schemas.health_schema import HealthResponse
from app.db.connection import get_connection


router = APIRouter(tags=["Health"])

@router.get("/health" , response_model=HealthResponse)
def health_check():
    db_status = "ok"

    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT 1")

    except Exception:
        db_status = "down"

    status = "ok" if db_status == "ok" else "degraded"
    return {
        "status": status,
        "database": db_status,
    }


