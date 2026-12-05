from sqlalchemy import select, update, delete

from app import database_core
from app.models.distribution_package_registry import DistributionPackageRegistry
from app.models.file_upload_status import FileUploadStatus

def get_latest_firmware_details(model: str) -> tuple[str, str, str]:
    with database_core.SessionLocal() as session:
        statement = select(DistributionPackageRegistry).where(
            DistributionPackageRegistry.device_model_number == model
            )
        firmware = session.execute(statement).scalar_one_or_none()

        if firmware is None:
            raise LookupError(f"Unknown device model: {model}")

        return (
            firmware.firmware_version,
            firmware.urgency.lower(),
            firmware.firmware_url
            )

def add_file_upload_status(object_id: str, object_key: str, status: str):
    with database_core.SessionLocal() as session:
        new_row = FileUploadStatus(
            object_id=object_id,
            object_key=object_key,
            status=status
            )
        session.add(new_row)
        session.commit()
        return

def remove_file_upload_status(object_id: str):
    with database_core.SessionLocal() as session:
        statement = delete(FileUploadStatus).where(FileUploadStatus.object_id == object_id)
        result = session.execute(statement)
        session.commit()

        if result.rowcount == 0:
            raise LookupError("No row found with that object_id.")

        return

def update_file_upload_status(object_id: str, status: str):
    with database_core.SessionLocal() as session:
        statement = update(FileUploadStatus).where(FileUploadStatus.object_id == object_id).values(status=status)
        result = session.execute(statement)
        session.commit()

        if result.rowcount == 0:
            raise LookupError("No row found with that object_id.")

        return
