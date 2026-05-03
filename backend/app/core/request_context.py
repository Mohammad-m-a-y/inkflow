from contextvars import ContextVar


current_actor_id : ContextVar[int | None] = ContextVar('current_actor_id', default=None)

current_ip : ContextVar[str | None] = ContextVar('current_ip', default=None)
