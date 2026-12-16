from fastapi import APIRouter
from fastapi import (
    HTTPException,
    Depends,
)
from app.schemas.admin import (
    CreateDeviceRequest,
    CreateDeviceResponse,
    HardwareModelData,
    DeleteDevicesResponse
    )

from app import auth
from app import database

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

@router.get("/list")
def get_device_list(response_model=list[HardwareModelData]):
    try:
        result = database.get_hardware_models()
    except ValueError as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    models = [
        {
            "id" : item.id,
            "model" : item.model_name,
            "description" : item.description
        }
        for item in result
    ]
    return models

@router.post("/delete")
def delete_devices(request: list[int], response_model=DeleteDevicesResponse):
    # Note: remove_hardware_models doesn't throw any exception in itself
    # So let the deeper exception throws come out from the database
    rows_affected: int = database.remove_hardware_models(request)
    return DeleteDevicesResponse(rows_affected=rows_affected)
