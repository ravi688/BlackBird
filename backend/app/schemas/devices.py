from pydantic import BaseModel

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
