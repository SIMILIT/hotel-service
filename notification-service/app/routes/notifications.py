from fastapi import APIRouter
from pydantic import BaseModel, EmailStr
from app.services.email_service import EmailService


router = APIRouter(prefix="/notifications", tags=["Notifications"])


class NotificationRequest(BaseModel):
    to_email: EmailStr
    subject: str
    message: str


@router.post("/email")
async def send_notification(data: NotificationRequest):
        return await EmailService.send_email(
        data.to_email,
        data.subject,
        data.message
    )