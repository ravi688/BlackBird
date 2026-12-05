from fastapi import APIRouter, HTTPException

import json
import base64

from app import database
from app.schemas.public import (
	CFURequest,
	CFUResponse,
	DUSRequest
	)

router = APIRouter(
	prefix="/public",
	tags=["Public"]
	)

# Params:
# 	serial: serial number of the device
#	version: version offered by the OTA server (latest available firmware version)
def encode_token(serial: str, version: str) -> str:
	payload = {
	"serial": serial,
	"version": version
	}
	json_bytes = json.dumps(
		payload,
		separators=(",", ":")
		).encode("utf-8")

	return base64.urlsafe_b64encode(json_bytes).decode("ascii").rstrip("=")

# Params:
#	token: string value created by encode_token() function
def decode_token(token: str) -> tuple[str, str]:
	padding = "=" * (-len(token) % 4)
	decoded = base64.urlsafe_b64decode(token + padding)
	payload = json.loads(decoded.decode("utf-8"))
	return payload["serial"], payload["version"]


@router.post("/check-for-update", response_model=CFUResponse)
async def check_for_update(request: CFURequest):
	token = encode_token(request.serial, request.version)
	try:
		version, priority, link = database.get_latest_firmware_details(request.model)
	except:
		raise HTTPException(status_code=404, detail="Unkown device model")
	return CFUResponse(
			version=version,
			priority=priority,
			tracking_token=token,
			link=link
			)

@router.post("/device-update-status")
async def device_update_status(request: DUSRequest):
	return { "message" : "ok" }
