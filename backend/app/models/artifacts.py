from datetime import datetime

from sqlalchemy import String, Integer, Boolean, DateTime
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

from app import database_core

class Artifact(database_core.Base):
    __tablename__ = "artifacts"

    artifact_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    artifact_key: Mapped[int] = mapped_column(
        String(100),
        unique=True,
        nullable=False
    )

    file_name: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    # Size in number of bytes
    size: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    creation_time: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )


class TemporaryArtifact(database_core.Base):
    __tablename__ = "temporary_artifacts"

    temporary_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    artifact_key: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        nullable=False
    )

    file_name: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    # Size in number of bytes
    size: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    # Holds the time stamp when the client/frontend last reported the upload status
    last_update_time: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    # True when artifact has been successfully uploaded
    is_completed: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False
    )
