import asyncio
import os
import aiosmtplib
from dotenv import load_dotenv

load_dotenv()

async def test():
    try:
        smtp = aiosmtplib.SMTP(
            hostname=os.getenv("SMTP_HOST"),
            port=int(os.getenv("SMTP_PORT")),
            start_tls=True,
            timeout=20
        )

        await smtp.connect()
        await smtp.login(
            os.getenv("SMTP_USER"),
            os.getenv("SMTP_PASSWORD")
        )

        print("Connexion Gmail réussie !")
        await smtp.quit()

    except Exception as e:
        print("Erreur :", type(e).__name__, str(e))

asyncio.run(test())