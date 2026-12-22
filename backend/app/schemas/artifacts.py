from pydantic import BaseModel

class UploadRequest(BaseModel):
    # Filename of the the file to be uploaded
    filename: str
    # Content type of the file (binary?)
    content_type: str
    # Size of the file in number of bytes
    size: int

class UploadResponse(BaseModel):
    # Unique id per object being uploaded
    object_id: str
    # Presigned url generated for uploading the file
    upload_url: str
    # A unique key to identify each object uploaded in the object storage uniquely
    # Note: It is as unique as 'object_id' is, as this also contains 'object_id' 
    object_key: str
    # The upload_url (presigned url) expires in this many seconds
    expires_in: int

class UploadStatusRequest(BaseModel):
    object_id: str
    # Possible values: "completed"
    status: str
