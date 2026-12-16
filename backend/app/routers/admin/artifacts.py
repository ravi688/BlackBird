from fastapi import APIRouter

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
    UploadStatusRequest
    )

from app import auth

router = APIRouter(
	prefix="/artifacts",
	tags=["Admin - Artifacts"],
    dependencies=[Depends(auth.authenticate_admin)]
	)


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

