from fastapi import FastAPI
from fastapi.exceptions import  RequestValidationError
from app.api.health_routes import router as health_router
from app.exceptions.custom import AppException
from app.exceptions.handler import app_exception_handler , unhandled_exception_handler , validation_exception_handler
from app.api.auth_routes import router as auth_router
from app.api.post_routes import router as post_router
from app.api.admin_routes import router as admin_router
from app.api.user_routes import router as user_router
from app.api.comment_routes import router as comment_router
from app.core.request_context_middleware import RequestContextMiddleware
from fastapi.middleware.cors import CORSMiddleware
from apscheduler.schedulers.background import BackgroundScheduler
from app.tasks.cleanup import delete_unverified_users
from contextlib import asynccontextmanager
from fastapi.staticfiles import StaticFiles





scheduler = BackgroundScheduler()



# deleting unverified users after 24 hours
@asynccontextmanager
async def lifespan(app: FastAPI):
    
    scheduler.add_job(delete_unverified_users, "interval", hours=1)
    scheduler.start()

    yield

    scheduler.shutdown()





app = FastAPI(lifespan=lifespan)

app.include_router(health_router)
app.include_router(auth_router)
app.include_router(post_router)
app.include_router(comment_router)
app.include_router(admin_router)
app.include_router(user_router)


# images path
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")



app.add_exception_handler(AppException, app_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(Exception, unhandled_exception_handler)



app.add_middleware(RequestContextMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)




@app.get("/")
def root():
    return {"message": "inkflow is running"}




