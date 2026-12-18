from pydantic import BaseModel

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
