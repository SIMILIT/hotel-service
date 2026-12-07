
import os
from dotenv import load_dotenv
from email.message import EmailMessage
import aiosmtplib

load_dotenv()


class EmailService:

    @staticmethod
    async def send_email(to_email: str, subject: str, message: str):

        try:
            email = EmailMessage()
            email["From"] = os.getenv("SMTP_USER")
            email["To"] = to_email
            email["Subject"] = subject
            email.set_content(message)

            await aiosmtplib.send(
                email,
                hostname=os.getenv("SMTP_HOST"),
                port=int(os.getenv("SMTP_PORT")),
                username=os.getenv("SMTP_USER"),
                password=os.getenv("SMTP_PASSWORD"),
                start_tls=True,
                timeout=20
            )

            return {
                "status": "success",
                "message": "Email envoyé avec succès"
            }

        except Exception as e:
            return {
                "status": "error",
                "message": "Échec de l'envoi de l'email",
                "detail": str(e)
            }
