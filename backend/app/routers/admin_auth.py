from fastapi import Response, APIRouter

from app.schemas.admin import LoginRequest
from app import auth

router = APIRouter(
    prefix="/admin_auth",
    tags=["AdminAuth"]
    )

@router.post("/login")
def login(data: LoginRequest, response: Response):
    auth.login(data.username, data.password, response)
    return {
        "message": "Login successful"
    }
