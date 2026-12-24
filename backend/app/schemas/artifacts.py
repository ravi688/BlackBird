from pydantic import BaseModel

class ArtifactCreateRequest(BaseModel):
    # Key of the file to be uploaded, it must be unique across all the Keys
    artifact_key: str
    # Content type of the file (binary?)
    content_type: str
    # Name of the file, this need not to be unique
    file_name: str
    # Size of the file in number of bytes
    size: int

class ArtifactCreateResponse(BaseModel):
    temporary_id: int
    # Presigned url generated for uploading the file
    upload_url: str
    # The upload_url (presigned url) expires in this many seconds
    expires_in: int

class UploadAliveRequest(BaseModel):
    temporary_id: int

class UploadCompleteRequest(BaseModel):
    temporary_id: int

class ArtifactData(BaseModel):
    # Unique ID
    artifact_id: int
    # Unique string
    artifact_key: str
    # file name
    file_name: str
    # size of the file (in bytes)
    size: int
    # Creation time of the artifact (after upload has been finished)
    creation_time: str

class UploadCompleteResponse(ArtifactData):
    pass

class ArtifactDownloadResponse(BaseModel):
    download_url: str
    file_name: str
    size: int
    expires_in: int
