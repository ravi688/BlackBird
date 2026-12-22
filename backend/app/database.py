from sqlalchemy import select, update, delete

from app import database_core
from app.models.distribution_package_registry import DistributionPackageRegistry
from app.models.file_upload_status import FileUploadStatus
from app.models.hardware_models import HardwareModel
from app.models.compatibility_groups import CompatibilityGroup
from app.models.distribution_package_registry import DistributionPackageRegistry
from app.models.latest_distribution_packages import LatestDistributionPackage
from app.models.compatibility_group_mappings import CompatibilityGroupMapping

def get_model_id_from_name(session, model_name: str) -> int | None:
    stmt = select(HardwareModel.id).where(HardwareModel.model_name == model_name)
    return session.execute(stmt).scalar_one_or_none()

def get_group_for_model(session, model_name: str) -> str | None:
    model_id: int = get_model_id_from_name(session, model_name)
    stmt = (select(CompatibilityGroupMapping.compatibility_group_id)
            .where(CompatibilityGroupMapping.model_id == model_id))
    return session.execute(stmt).scalar_one_or_none()

def get_distribution_package_for_group(session, group_id: int) -> DistributionPackageRegistry:
        stmt = (select(LatestDistributionPackage.distribution_package_id)
                .where(LatestDistributionPackage.compatibility_group_id == group_id))
        package_id = session.execute(stmt).scalar_one_or_none()
        if package_id is None:
            raise LookupError("No distribution package id found for the given compatibility group")
        stmt = (select(DistributionPackageRegistry)
                .where(DistributionPackageRegistry.id == package_id))
        package = session.execute(stmt).scalar_one_or_none()
        if package is None:
            raise LookupError("No distribution package found with the given distribution package id")
        return package

def get_distribution_package_for_model(session, model_name: str) -> DistributionPackageRegistry:
        group_id = get_group_for_model(session, model_name)
        if group_id is None:
            raise LookupError("No compatibility group found for the given model name")
        package = get_distribution_package_for_group(session, group_id)
        return package

def get_latest_firmware_details(model: str) -> tuple[str, str, str]:
    with database_core.SessionLocal() as session:
        package = get_distribution_package_for_model(session, model)
        return (
                package.firmware_version,
                package.priority.value,
                package.description
            )

def get_firmware_object_key_from_id(session, object_id) -> str:
    stmt = (select(FileUploadStatus.object_key)
            .where(FileUploadStatus.object_id == object_id))
    object_key = session.execute(stmt).scalar_one_or_none()
    if object_key is None:
        raise LookupError("No object_key exists for given object_id")
    return object_key

def get_firmware_object_key(model: str, version: str) -> str:
    with database_core.SessionLocal() as session:
        package = get_distribution_package_for_model(session, model)
        object_key = get_firmware_object_key_from_id(session, package.firmware_object_id)
        return object_key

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

# Params:
#   object_id: id of the file object
# Returns: true if the file's upload status is marked as 'complete', otherwise returns false
def check_file_upload_finished(object_id: str) -> bool:
    with database_core.SessionLocal() as session:
        stmt = select(FileUploadStatus).where(FileUploadStatus.object_id == object_id)
        row = session.execute(stmt).scalar_one_or_none()
        if row is None:
            raise LookupError("No row found with that object_id.")
        else:
            return row.status == "complete"

# Params:
#   model: Hardware model name in string format
#   desc: small description about the hardware model
# Returns: id, an integer value
def add_hardware_model(model: str, desc: str) -> int:
    with database_core.SessionLocal() as session:
        # Check if a hardware model with the same name already exists
        stmt = select(HardwareModel).where(HardwareModel.model_name == model)
        result = session.execute(stmt).scalar_one_or_none()
        if result is None:
            # Add a new row
            new_row = HardwareModel(model_name=model, description=desc)
            session.add(new_row)
            session.commit()
            return new_row.id
        else:
            raise ValueError("Hardware model with the same name already exists")
            return

# Params:
#   model_ids: list of model IDs
# Returns: number of rows affected
# NOTE: It ignores the ids which are invalid and the rest are removed
def remove_hardware_models(model_ids: list[int]) -> int:
    with database_core.SessionLocal() as session:
        stmt = delete(HardwareModel).where(HardwareModel.id.in_(model_ids))
        result = session.execute(stmt)
        session.commit()
        return result.rowcount

# Params:
#   model_id: ID of the model to be edited
#   model_name: New model name, can be None
#   description: New Description, can be None
# Returns: Updated model info
def edit_hardware_model(model_id: int, model_name : str | None, description : str | None) -> HardwareModel:
    with database_core.SessionLocal() as session:
        model = session.scalar(select(HardwareModel).where(HardwareModel.id == model_id))
        if model is None:
            raise LookupError("Hardware model not found")
        if model_name is not None:
            model.model_name = model_name
        if description is not None:
            model.description = description
        session.commit()
        session.refresh(model)
        return model

# Params:
#   None
# Returns: list of all the hardware model details from the hardware models table
def get_hardware_models() -> list[HardwareModel]:
    with database_core.SessionLocal() as session:
        stmt = select(HardwareModel)
        models = session.execute(stmt).scalars().all()
        if models is None:
            raise ValueError("Failed to get hardware model list")
        else:
            return models

# Params:
#   group_name: name of the compatibility group in string format
#   desc: small description about the compatiblity group
# Returns: nothing
def add_compatibility_group(group_name: str, desc: str):
    with database_core.SessionLocal() as session:
        # Check if a compatibility group with the same name already exists
        stmt = select(CompatibilityGroup).where(CompatibilityGroup.group_name == group_name)
        result = session.execute(stmt).scalar_one_or_none()
        if result is None:
            # Add a new row
            new_row = CompatibilityGroup(group_name=group_name, description=desc)
            session.add(new_row)
            session.commit()
            return new_row.id
        else:
            raise ValueError("Compatibility Group with the same name already exists")
        return

# Params:
#   group_ids: list of group IDs
# Returns: number of rows affected
# NOTE: It ignores the ids which are invalid and the rest are removed
def remove_groups(group_ids: list[int]) -> int:
    with database_core.SessionLocal() as session:
        stmt = delete(CompatibilityGroup).where(CompatibilityGroup.id.in_(group_ids))
        result = session.execute(stmt)
        session.commit()
        return result.rowcount

# Params:
#   model_id: ID of the model to be edited
#   model_name: New model name, can be None
#   description: New Description, can be None
# Returns: Updated model info
def edit_compatibility_group(group_id: int, group_name : str | None, description : str | None) -> CompatibilityGroup:
    with database_core.SessionLocal() as session:
        group = session.scalar(select(CompatibilityGroup).where(CompatibilityGroup.id == group_id))
        if group is None:
            raise LookupError("CompatibilityGroup not found")
        # TODO: Check if the new edited name is unique across all the existing group names
        if group_name is not None:
            group.group_name = group_name
        if description is not None:
            group.description = description
        session.commit()
        session.refresh(group)
        return group

# Params:
#   None
# Returns: list of all the compatibility group details from the compatibility groups table
def get_compatibility_groups() -> list[CompatibilityGroup]:
    with database_core.SessionLocal() as session:
        stmt = select(CompatibilityGroup)
        groups = session.execute(stmt).scalars().all()
        if groups is None:
            raise ValueError("Failed to get compatibility group list")
        else:
            return groups

def get_model_from_id(session, model_id: int) -> HardwareModel | None:
    stmt = select(HardwareModel).where(HardwareModel.id == model_id)
    return session.execute(stmt).scalar_one_or_none()

def get_model_name_from_id(session, model_id: int) -> str | None:
    model = get_model_from_id(session, model_id)
    if model is None:
        return None
    else:
        return model.model_name

def get_models_for_group(group_id: int) -> list[HardwareModel]:
    with database_core.SessionLocal() as session:
        stmt = select(CompatibilityGroup).where(CompatibilityGroup.id == group_id)
        result = session.execute(stmt).scalar_one_or_none()
        if result is None:
            raise LookupError("No compatibility group found for the given group id")
        else:
            mappings = result.hardware_models
            models = [
                get_model_from_id(session, item.model_id)
                for item in mappings
            ]
            return models

def add_compatibility_group_mapping(group_id: str, model_id: int):
    with database_core.SessionLocal() as session:
        # Ensure that group_id exists
        stmt = select(CompatibilityGroup).where(CompatibilityGroup.id == group_id)
        group = session.execute(stmt).scalar_one_or_none()
        if group is None:
            raise ValueError(f"No compatibility group exists with name {group_id}")
        # Ensure that hardware model name exists
        model_name: str = get_model_name_from_id(session, model_id)
        if model_name is None:
            raise ValueError(f"No hardware model exist with id {model_id}")
        # Ensure that no earlier mapping is associated with the provided model name
        stmt = (select(CompatibilityGroupMapping)
                .where(CompatibilityGroupMapping.model_id == model_id))
        mapping = session.execute(stmt).scalar_one_or_none()
        if mapping is not None:
            raise ValueError("Model name already has mapping to a compatibility group")
        # Create a mapping
        new_row = CompatibilityGroupMapping(
                        compatibility_group_id=group_id,
                        model_id=model_id
                    )
        session.add(new_row)
        session.commit()
        return

def remove_compatibility_group_mappings(group_id: int, model_ids: list[int]) -> int:
    with database_core.SessionLocal() as session:
        # Check each hardware model id belongs to an existing mapping
        for model_id in model_ids:
            stmt = select(CompatibilityGroupMapping).where(CompatibilityGroupMapping.compatibility_group_id == group_id,
                CompatibilityGroupMapping.model_id == model_id)
            result = session.execute(stmt).scalar_one_or_none()
            if result is None:
                raise ValueError("Invalid mapping is requested to be deleted")
        # Now delete all the requested mappings
        stmt = delete(CompatibilityGroupMapping).where(CompatibilityGroupMapping.model_id.in_(model_ids))
        result = session.execute(stmt)
        session.commit()
        return result.rowcount

def add_distribution_package(
    object_id: str,
    group_id: str,
    priority: str,
    version: str,
    description: str) -> int:
    with database_core.SessionLocal() as session:
        new_row = DistributionPackageRegistry(
                    compatiblity_group_id=group_id,
                    firmware_version=version,
                    priority=priority,
                    firmware_object_id=object_id,
                    description=description
                )
        session.add(new_row)
        session.commit()
        return new_row.id

def update_latest_distribution_package(group_id: int, package_id: int):
    with database_core.SessionLocal() as session:
        stmt = select(LatestDistributionPackage).where(
            LatestDistributionPackage.compatibility_group_id == group_id
        )

        result = session.execute(stmt).scalar_one_or_none()

        if result is None:
            raise LookupError(
                f"No distribution package entry exists for compatibility group: {group_id}"
            )

        result.distribution_package_id = package_id
        session.commit()
