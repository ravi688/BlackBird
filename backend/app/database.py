import os
from datetime import datetime

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from sqlalchemy import String, Text, DateTime
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

from sqlalchemy import select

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


class FirmwareRegistry(Base):
    __tablename__ = "firmware_registry"

    device_model_number: Mapped[str] = mapped_column(
        String(100),
        primary_key=True
    )

    firmware_version: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    urgency: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    firmware_url: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )

    
def init_db():
    Base.metadata.create_all(bind=engine)
    

def get_latest_firmware_details(model: str) -> tuple[str, str, str]:
    with SessionLocal() as session:
        statement = select(FirmwareRegistry).where(
            FirmwareRegistry.device_model_number == model
            )
        firmware = session.execute(statement).scalar_one_or_none()

        if firmware is None:
            raise LookupError(f"Unknown device model: {model}")

        return (
            firmware.firmware_version,
            firmware.urgency.lower(),
            firmware.firmware_url
            )