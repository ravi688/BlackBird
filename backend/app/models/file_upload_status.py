from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column

from app import database_core

class FileUploadStatus(database_core.Base):
    __tablename__ = "file_upload_status"

    object_id: Mapped[str] = mapped_column(
        String(100),
        primary_key=True
    )

    object_key: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )
