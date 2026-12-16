from fastapi import APIRouter
from fastapi import (
    HTTPException,
    Depends,
)
from app.schemas.admin import (
    CreateDeviceRequest,
    CreateDeviceResponse,
    )

from app import auth

router = APIRouter(
    prefix="/models",
    tags=["Admin - Models"],
    dependencies=[Depends(auth.authenticate_admin)]
    )


@router.post("/create")
def create_device(request: CreateDeviceRequest, response_model=CreateDeviceResponse):
    try:
        device_id: int = database.add_hardware_model(request.model, request.description)
    except ValueError as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    return CreateDeviceResponse(device_id=device_id)
