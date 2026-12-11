from fastapi import FastAPI
from src.db import Base, engine
from src.models import *
from src.routers import role_router, user_router, supplier_router, brand_router, manufacturer_router
from starlette.middleware.sessions import SessionMiddleware
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
import uvicorn

app = FastAPI()
app.add_middleware(
    SessionMiddleware, secret_key=os.getenv("SECRET_KEY"), max_age=3600, same_site="none", https_only=True
)
app.add_middleware(
    CORSMiddleware, allow_origins=["http://127.0.0.1:3000"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"]
)

app.mount(
    "/static", StaticFiles(directory="D:/Web/Cloned/SunValley"), name="static"
)

app.include_router(role_router.router)
app.include_router(user_router.router)
app.include_router(supplier_router.router)
app.include_router(brand_router.router)
app.include_router(manufacturer_router.router)

#creates the databasekimikimi
Base.metadata.create_all(bind=engine)

if __name__ == "__main__":
    uvicorn.run("src.main:app", reload=True)

