from sqlalchemy import select, update, delete, func, text, and_

from app import database_core
from app.models.distribution_package_registry import DistributionPackageRegistry
from app.models.hardware_models import HardwareModel
from app.models.compatibility_groups import CompatibilityGroup
from app.models.distribution_package_registry import DistributionPackageRegistry
from app.models.latest_distribution_packages import LatestDistributionPackage
from app.models.compatibility_group_mappings import CompatibilityGroupMapping
from app.models.artifacts import TemporaryArtifact, Artifact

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


def get_artifact_from_temporary_id(session, temporary_id: int):
    stmt = (select(TemporaryArtifact)
            .where(TemporaryArtifact.temporary_id == temporary_id))
    result = session.execute(stmt).scalar_one_or_none()
    return result

# Returns true if artifact upload has been expired
def temporary_artifact_status(temporary_id: int, status: str):
    with database_core.SessionLocal() as session:
        result = get_artifact_from_temporary_id(session, temporary_id)
        if result is None:
            raise LookupError("No temporary artifact found with the given temporary_id")
        if result.is_completed:
            raise ValueError("Artifact upload completed. No need for more status updates")
        if status == "alive":
            current_time = func.now()
            elapsed = session.scalar(
                select(current_time - result.last_update_time
                        >= text("INTERVAL '1 second'")
                    )
                )
            if elapsed:
                raise ValueError("Artifact has been expired")
            else:
                result.last_update_time = current_time
                session.commit()
        elif status == "completed":
            result.is_completed = True
            session.commit()
        else:
            raise ValueError("Invalid status")

def get_artifact_details_from_temporary_id(temporary_id: int) -> TemporaryArtifact:
    with database_core.SessionLocal() as session:
        result = get_artifact_from_temporary_id(session, temporary_id)
        if result is None:
            raise LookupError("No temporary artifact found with the given temporary_id")
        else:
            return result

# Deletes all the expired-uncompleted entires from temporary_artifacts table
def temporary_artifact_expired_cleanup(session):
    current_time = func.now()
    stmt = (delete(TemporaryArtifact)
            .where(and_(
                current_time - TemporaryArtifact.last_update_time
                >= text("INTERVAL '1 second'"),
                TemporaryArtifact.is_completed != True)
            ))
    session.execute(stmt)
    session.flush()

# Returns: temporary id
def create_temporary_artifact(artifact_key: str, file_name: str, size: int) -> int:
    with database_core.SessionLocal() as session:
        temporary_artifact_expired_cleanup(session)
        stmt = (select(TemporaryArtifact)
                .where(
                    and_(
                        TemporaryArtifact.artifact_key == artifact_key,
                        TemporaryArtifact.is_completed == True
                    )
                ))
        result = session.execute(stmt).scalar_one_or_none()
        if result is not None:
            raise ValueError("Artifact Key is not unique, an artifact (completed) already exists with the same key")
        stmt = (select(TemporaryArtifact)
                .where(
                    and_(
                        TemporaryArtifact.artifact_key == artifact_key,
                        TemporaryArtifact.is_completed == False
                    )
                ))
        result = session.execute(stmt).scalar_one_or_none()
        if result is not None:
            raise ValueError("Uncompleted temporary artifact with the same key already exists, wait some time")
        new_row = TemporaryArtifact(
            artifact_key=artifact_key,
            file_name=file_name,
            size=size
        )
        session.add(new_row)
        session.commit()
        return new_row.temporary_id

# NOTE: temporary_artifact_status(temporary_id, "completed") must be called before calling this function
# OR a precondition check must be added to ensure only completed uploads must be turned into artifacts
def create_artifact(artifact_details: TemporaryArtifact) -> Artifact:
    with database_core.SessionLocal() as session:
        new_row = Artifact(
            artifact_key=artifact_details.artifact_key, 
            file_name=artifact_details.file_name,
            size=artifact_details.size
        )
        session.add(new_row)
        session.commit()
        return new_row

# Params:
#   None
# Returns: list of all the hardware model details from the hardware models table
def get_artifacts() -> list[Artifact]:
    with database_core.SessionLocal() as session:
        stmt = select(Artifact)
        artifacts = session.execute(stmt).scalars().all()
        if artifacts is None:
            raise ValueError("Failed to get artifacts list")
        else:
            return artifacts

def get_artifact_from_id(artifact_id: int) -> Artifact:
    with database_core.SessionLocal() as session:
        stmt = select(Artifact).where(Artifact.artifact_id == artifact_id)
        result = session.execute(stmt).scalar_one_or_none()
        if result is None:
            raise LookupError("No artifact found with the given artifact id")
        else:
            return result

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

def validate_priority(priority: str) -> bool:
    return priority in [ "High", "Medium", "Low" ]

def is_version_unique_for_group(session, group_id: int, version: str):
    stmt = select(CompatibilityGroup).where(CompatibilityGroup.id == group_id)
    result = session.execute(stmt).scalar_one_or_none()
    if result is None:
        raise LookupError("No compatibility group exists with the given id")
    packages = result.distribution_packages
    found = next((x for x in packages if x.version == version), None)
    return found == None

def add_distribution_package(
    group_id: int,
    artifact_id: int,
    priority: str,
    version: str,
    description: str) -> DistributionPackageRegistry:
    with database_core.SessionLocal() as session:
        if not validate_priority(priority):
            raise ValueError("Invalid priority, it can be one of High, Medium, and Low")
        if not is_version_unique_for_group(session, group_id, version):
            raise ValueError("Matching version already exists")
        new_row = DistributionPackageRegistry(
                    group_id=group_id,
                    artifact_id=artifact_id,
                    version=version,
                    priority=priority,
                    description=description
                )
        session.add(new_row)
        session.commit()
        return new_row

def get_distribution_packages() -> list[DistributionPackageRegistry]:
    with database_core.SessionLocal() as session:
        stmt = select(DistributionPackageRegistry)
        packages = session.execute(stmt).scalars().all()
        if packages is None:
            raise ValueError("Failed to get distribution packages list")
        else:
            return packages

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
