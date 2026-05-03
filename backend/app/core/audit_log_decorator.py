import logging
from functools import wraps
from typing import Callable
from app.core.request_context import current_actor_id, current_ip


logger = logging.getLogger(__name__)


def audit_log(
    action: str,
    log_errors: bool = True,
    target_getter: Callable | None = None
):
    def decorator(func):

        @wraps(func)
        def wrapper(*args, **kwargs):
            service_instance = args[0]
            audit_repo = getattr(service_instance, "audit_repo", None)

            actor_id = kwargs.get('actor_id')
            ip_address = current_ip.get()

            print(f"AUDIT DECORATOR: Received actor_id: {actor_id}, action: {action}")

            try:
                result = func(*args, **kwargs)

                if audit_repo:
                    target = None
                    if target_getter:
                        target = target_getter(result)

                    try:
                        audit_repo.create(
                            actor_id=actor_id,
                            action=action,
                            target=target,
                            ip_address=ip_address
                        )
                        service_instance.db.commit()
                    except Exception:
                        service_instance.db.rollback()
                        raise


                else:
                    logger.warning(
                        f"audit_repo not found in {service_instance.__class__.__name__}"
                    )

                return result

            except Exception:

                if audit_repo and log_errors:
                    try:
                        audit_repo.create(
                            actor_id=actor_id,
                            action=f"{action}_failed",
                            target=None,
                            ip_address=ip_address
                        )
                        service_instance.db.commit()
                    except Exception:
                        service_instance.db.rollback()
                        raise

                raise

        return wrapper
    return decorator



