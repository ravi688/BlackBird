import os

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg://blackbird:secret@localhost:5432/blackbird_db"
    )

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
    )

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    expire_on_commit=False
    )

class Base(DeclarativeBase):
    pass

    
def init_db():
    Base.metadata.create_all(bind=engine)
