from pydantic import BaseModel

class LoginRequest(BaseModel):
    username: str
    password: str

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

class CreateDeviceRequest(BaseModel):
    # Model number of the device in string format
    # NOTE: Model number must be unique across all the products being offered
    model: str
    # Small description of the device, it doesn't have much purpose.
    description: str

class CreateDeviceResponse(BaseModel):
    # Unique id derived from the model number or just unique in itself.
    device_id: int

class DeleteDevicesResponse(BaseModel):
    # Number of rows affected
    rows_affected: int

class HardwareModelData(BaseModel):
    id: int
    model: str
    description: str

class EditDeviceRequest(BaseModel):
    id: int
    model_name: str | None = None
    description: str | None = None

class EditDeviceResponse(HardwareModelData):
    pass

# Create Compatibility Group Request
class CCGRequest(BaseModel):
    # This should be a unique string across all the compatibility group id names
    group_id: str
    # Small description of this compatibility group
    description: str

# Create Compatibility Group Mapping Request
class CCGMRequest(BaseModel):
    # Valid group id, it should exist in the Compatibility Groups Table
    group_id: str
    # Valid hardware model number, it should exist in the Hardware Models Table
    model: str

class CDPRequest(BaseModel):
    # Unique identifier referring to firmware file uploaded to the object storage
    # The file being referred here will be distributed across the devices mentioned.
    object_id: str
    # Valid compatibility group id
    group_id: str
    # Priority of this update/distribution
    # Possible values: High, Medium, Low
    priority: str
    # Version of the firmware
    version: str
    # Small description of the firmware update, what is new? etc.
    # It will be displayed on the receiving device to let the user know what is special to the update
    description: str

class CDPResponse(BaseModel):
    # Distribution package id, this is a unique id across all the distribution packages created.
    dp_id: int
