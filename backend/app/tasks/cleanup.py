from datetime import datetime, timedelta, timezone
from app.db.session import SessionLocal
from app.models.user_model import User



def delete_unverified_users():
    db = SessionLocal()

    try:
        threshhold = datetime.now(timezone.utc) - timedelta(hours=24)

        users_to_delete = db.query(User).filter(
            User.is_verified == False,
            User.created_at < threshhold
        ).all()

        for user in users_to_delete:
            db.delete(user)


        db.commit()

    except Exception:
        db.rollback()
        raise

    finally:
        db.close