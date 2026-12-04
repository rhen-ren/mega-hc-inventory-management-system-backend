from fastapi import FastAPI
from src.db import Base, engine
from src.models import *
import uvicorn

app = FastAPI()
# app.include_router()

#creates the databasekimikimi
Base.metadata.create_all(bind=engine)

if __name__ == "__main__":
    uvicorn.run("src.main:app", reload=True)

