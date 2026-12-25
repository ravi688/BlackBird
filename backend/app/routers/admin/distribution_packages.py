from fastapi import APIRouter
from app import database

from fastapi import (
    HTTPException,
    Depends
)
from app.schemas.distribution_packages import (
    CDPRequest,
    CDPResponse,
    DistributionPackageData
    )
from app import auth

router = APIRouter(
    prefix="/distribution-packages",
    tags=["Admin - DistributionPackages"],
    dependencies=[Depends(auth.authenticate_admin)]
    )

@router.post("/create", response_model=CDPResponse)
def create_distribution_package(request: CDPRequest):
    try:
        result = database.add_distribution_package(
                    request.group_id,
                    request.artifact_id,
                    request.priority,
                    request.version,
                    request.description
                )
        database.update_latest_distribution_package(result.group_id, result.id)
    except (ValueError, LookupError) as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    return CDPResponse(
                package_id=result.id,
                group_id=result.group_id,
                artifact_id=result.artifact_id,
                priority=str(result.priority),
                version=result.version,
                creation_time=str(result.creation_time),
                description=result.description
    )

@router.get("/list", response_model=list[DistributionPackageData])
def get_distribution_package_list():
    try:
        packages = database.get_distribution_packages()
    except ValueError as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    return [
        {
            "package_id" : item.id,
            "group_id" : item.group_id,
            "artifact_id" : item.artifact_id,
            "priority" : item.priority,
            "version" : item.version,
            "creation_time" : str(item.creation_time),
            "description" : item.description
        }
        for item in packages
    ]