from fastapi import FastAPI
from src.db import Base, engine
from src.models import *
from src.routers import role_router, user_router, supplier_router, brand_router, manufacturer_router, medicine_router, vaccine_router, medical_supplies_router, history_router, furniture_router, medical_equipment_router, electronic_device_router, office_supplies_router
from src.routers import dashboard_router
from src.routers import batch_router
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
    CORSMiddleware, allow_origins=["https://mega-hc-inventory-management-system-backend.fastapicloud.dev"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"]
)



app.include_router(role_router.router)
app.include_router(user_router.router)
app.include_router(supplier_router.router)
app.include_router(brand_router.router)
app.include_router(manufacturer_router.router)
app.include_router(medicine_router.router)
app.include_router(vaccine_router.router)
app.include_router(medical_supplies_router.router)
app.include_router(history_router.router)
app.include_router(furniture_router.router)
app.include_router(medical_equipment_router.router)
app.include_router(electronic_device_router.router)
app.include_router(office_supplies_router.router)
app.include_router(dashboard_router.router)
app.include_router(batch_router.router)


# app.mount(
#     "/static", StaticFiles(directory="D:/Web/Cloned/SunValley"), name="static"
# )
app.mount(
    "/static", StaticFiles(directory="src/static"), name="static"
)


#creates the databasekimikimi
Base.metadata.create_all(bind=engine)

if __name__ == "__main__":
    uvicorn.run("src.main:app", reload=True)

