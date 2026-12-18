from pathlib import Path

import pytest
from sqlalchemy import URL, create_engine
from sqlalchemy.orm import sessionmaker

import src.models
from src.db import Base


DATABASE_URL = URL.create(
    "sqlite",
    database=str(Path(__file__).with_name("test_db.sqlite")),
)
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


@pytest.fixture
def db_session():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)
