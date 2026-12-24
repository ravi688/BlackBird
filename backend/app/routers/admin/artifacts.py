from fastapi import APIRouter

from fastapi import (
    Request,
    Response,
    HTTPException,
    Depends,
)

from app.schemas.artifacts import (
    ArtifactCreateRequest,
    ArtifactCreateResponse,
    UploadAliveRequest,
    UploadCompleteRequest,
    UploadCompleteResponse,
    ArtifactData,
    ArtifactDownloadResponse
    )

from app import auth

router = APIRouter(
	prefix="/artifacts",
	tags=["Admin - Artifacts"],
    dependencies=[Depends(auth.authenticate_admin)]
	)


from app import database
from app import objectstorage

@router.post("/create", response_model=ArtifactCreateResponse)
def create(request: ArtifactCreateRequest):
    try:
        # Create an entry in a scratch table, and get a temporary id
        temporary_id: int = database.create_temporary_artifact(
                                        request.artifact_key,
                                        request.file_name,
                                        request.size
                                    )
        expires_in: int = 600
        upload_url = objectstorage.generate_presigned_url_for_upload(request.artifact_key, expires_in)
    except (ValueError, LookupError) as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    return ArtifactCreateResponse(
        temporary_id = temporary_id,
        upload_url = upload_url,
        expires_in = expires_in
    )

@router.post("/upload-alive")
def upload_alive(request: UploadAliveRequest):
    try:
        database.temporary_artifact_status(request.temporary_id, "alive")
    except (ValueError, LookupError) as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    return { "message" : "ok" }

@router.post("/upload-complete", response_model=UploadCompleteResponse)
def upload_complete(request: UploadCompleteRequest):
    try:
        artifact_details = database.get_artifact_details_from_temporary_id(request.temporary_id)
        # verify the uploaded file for existence on the object storage before proceeding
        if not objectstorage.ensure_file_existence(artifact_details.artifact_key):
            raise ValueError("File hasn't been uploaded correctly")
        database.temporary_artifact_status(request.temporary_id, "completed")
        result = database.create_artifact(artifact_details)
    except (ValueError, LookupError) as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    return UploadCompleteResponse(
        artifact_id = result.artifact_id,
        artifact_key = result.artifact_key,
        file_name = result.file_name,
        size = result.size,
        creation_time = str(result.creation_time)
    )

@router.get("/list", response_model=list[ArtifactData])
def get_artifact_list():
    try:
        result = database.get_artifacts()
    except ValueError as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    artifacts = [
        {
            "artifact_id" : item.artifact_id,
            "artifact_key" : item.artifact_key,
            "file_name" : item.file_name,
            "size" : item.size,
            "creation_time" : str(item.creation_time)
        }
        for item in result
    ]
    return artifacts

@router.get("/{artifact_id}/download", response_model=ArtifactDownloadResponse)
def download(artifact_id: int):
    try:
        artifact = database.get_artifact_from_id(artifact_id)
        expires_in: int = 600
        download_url = objectstorage.generate_presigned_url_for_download(artifact.artifact_key, expires_in)
    except LookupError as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    return ArtifactDownloadResponse(
        download_url = download_url,
        file_name = artifact.file_name,
        size = artifact.size,
        expires_in = expires_in
    )
