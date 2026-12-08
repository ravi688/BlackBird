from fastapi import APIRouter
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import (
    Request,
    Response,
    HTTPException,
    Depends,
)

from app.schemas.admin import (
    LoginRequest,
    UploadRequest,
    UploadResponse,
    UploadStatusRequest,
    CreateDeviceRequest,
    CreateDeviceResponse,
    CCGRequest,
    CCGMRequest,
    CDPRequest,
    CDPResponse
    )

from app import auth

router = APIRouter(
	prefix="/admin",
	tags=["Admin"],
    dependencies=[Depends(auth.authenticate_admin)]
	)


# --------------------------------------------------
# API endpoints
# --------------------------------------------------
@router.post("/logout")
def logout(
    request: Request,
    response: Response,
):
    auth.logout(request, response)
    return {"message": "Logged out"}


@router.get("/me")
def get_current_admin(
    admin: str = Depends(auth.authenticate_admin),
):
    return {
        "authenticated": True,
        "username": admin,
    }

import uuid
from app import database
from app import objectstorage

def generate_object_id_and_key(filename: str) -> tuple[str, str]:
    id = str(uuid.uuid7())
    key = f"{id}.{filename}"
    return id, key

@router.post("/upload")
def upload(request: UploadRequest, response_model=UploadResponse):
    object_id, object_key = generate_object_id_and_key(request.filename)
    expires_in: int = 600
    upload_url = objectstorage.generate_presigned_url_for_upload(object_key, expires_in)
    database.add_file_upload_status(object_id, object_key, status="pending")
    return UploadResponse(
        object_id = object_id,
        upload_url = upload_url,
        object_key = object_key,
        expires_in = expires_in
    )

@router.post("/upload-status")
def upload_status(request: UploadStatusRequest):
    try:
        database.update_file_upload_status(request.object_id, status=request.status)
    except Exception as e:
        raise HTTPException(status_code=404, detail=f"{e}")
    return { "message" : "ok" }

@router.post("/devices")
def create_device(request: CreateDeviceRequest, response_model=CreateDeviceResponse):
    try:
        device_id: int = database.add_hardware_model(request.model, request.description)
    except ValueError as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    return CreateDeviceResponse(device_id=device_id)

@router.post("/compatibility-groups")
def create_compatibility_group(request: CCGRequest):
    try:
        database.add_compatibility_group(request.group_id, request.description)
    except Exception as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    return { "message" : "ok" }

@router.post("/compatibility-group-mappings")
def create_compatibility_group_mapping(request: CCGMRequest):
    try:
        database.add_compatibility_group_mapping(request.group_id, request.model)
    except ValueError as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    return { "message" : "ok" }

@router.post("/distribution-packages")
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
