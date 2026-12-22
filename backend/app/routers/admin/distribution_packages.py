from fastapi import APIRouter
from app import database

from fastapi import (
    HTTPException,
    Depends
)
from app.schemas.distribution_packages import (
    CDPRequest,
    CDPResponse
    )
from app import auth

router = APIRouter(
    prefix="/distribution-packages",
    tags=["Admin - DistributionPackages"],
    dependencies=[Depends(auth.authenticate_admin)]
    )

@router.post("/create")
def create_distribution_package(request: CDPRequest, response_model=CDPResponse):
    if not database.check_file_upload_finished(request.object_id):
        raise HTTPException(status_code=403, detail="Object is still being uploaded. Wait.")
    try:
        id: int = database.add_distribution_package(
                    request.object_id,
                    request.group_id,
                    request.priority,
                    request.version,
                    request.description
                )
    except ValueError as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    try:
        database.update_latest_distribution_package(request.group_id, id)
    except ValueError as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    return { "message" : "ok" }
