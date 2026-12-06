import asyncio
import json
import logging
import os
from collections import deque
import aio_pika
from fastapi import FastAPI
import aiosmtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

# Configuration des logs
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

app = FastAPI(title="Notification Service")

# --- CONFIGURATION RABBITMQ ---
RABBITMQ_HOST = os.getenv("RABBITMQ_HOST", "rabbitmq")

# --- CONFIGURATION SMTP (EMAIL) ---
SMTP_HOST = os.getenv("SMTP_HOST", "smtp.mailtrap.io")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SMTP_FROM = os.getenv("SMTP_FROM", SMTP_USER)

# Stocke les dernières notifications en mémoire pour le frontend React
# maxlen=20 signifie qu'on garde les 20 dernières
recent_notifications = deque(maxlen=20)


async def send_email(to_email: str, subject: str, html_body: str):
    """Fonction asynchrone pour envoyer un email via SMTP."""
    if not SMTP_USER or not SMTP_PASSWORD:
        logger.warning("⚠️ [EMAIL IGNORÉ] Identifiants SMTP manquants. Vérifiez docker-compose.yml.")
        return

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = f"Gestion Hotel <{SMTP_FROM}>"
    msg["To"] = to_email
    msg.attach(MIMEText(html_body, "html"))

    try:
        await aiosmtplib.send(
            msg,
            hostname=SMTP_HOST,
            port=SMTP_PORT,
            start_tls=True,
            username=SMTP_USER,
            password=SMTP_PASSWORD,
        )
        logger.info(f"📧 [EMAIL ENVOYÉ] À {to_email} - Sujet: {subject}")
    except Exception as e:
        logger.error(f"❌ [EMAIL ÉCHEC] Impossible d'envoyer à {to_email}: {e}")


async def process_message(message: aio_pika.IncomingMessage):
    """Fonction appelée à chaque réception d'un message RabbitMQ"""
    async with message.process():
        try:
            data = json.loads(message.body.decode())
            event = data.get("event")
            
            logger.info(f"📩 Événement reçu : {event}")

            # ⚠️ Il faut que le core-service envoie client_email dans le payload RabbitMQ
            client_email = data.get("client_email", "client.test@example.com")
            logger.info(f"🔍 DEBUG: L'email extrait du message est : {client_email}")
            id_reservation = data.get("idReservation", "Inconnu")
            numero_chambre = data.get("numeroChambre", "Inconnu")

            if event == "reservation.created":
                # 1. Envoi de l'email réel
                subject = f"Confirmation de votre réservation #{id_reservation}"
                body = f"""
                <div style="font-family: Arial, sans-serif; color: #333;">
                    <h2 style="color: #4F46E5;">Réservation Confirmée !</h2>
                    <p>Bonjour,</p>
                    <p>Nous avons le plaisir de vous confirmer votre réservation pour la <strong>Chambre {numero_chambre}</strong>.</p>
                    <p>Votre numéro de réservation est le <strong>#{id_reservation}</strong>.</p>
                    <br>
                    <p>À très bientôt,</p>
                    <p>L'équipe de l'Hôtel</p>
                </div>
                """
                await send_email(client_email, subject, body)

                # 2. Ajout à la file de notifications pour React
                recent_notifications.append({
                    "id": id_reservation,
                    "message": f"Nouvelle réservation #{id_reservation} (Chambre {numero_chambre})",
                    "type": "success"
                })

            elif event == "payment.completed":
                subject = f"Paiement validé - Réservation #{id_reservation}"
                body = f"<h2>Paiement Réussi</h2><p>Votre paiement pour la réservation {id_reservation} a bien été validé. Votre facture est en pièce jointe (simulation).</p>"
                await send_email(client_email, subject, body)

                recent_notifications.append({
                    "id": id_reservation,
                    "message": f"Paiement validé pour la réservation #{id_reservation}",
                    "type": "info"
                })

            elif event == "payment.failed":
                subject = f"Échec du paiement - Réservation #{id_reservation}"
                body = f"<h2>Échec du paiement</h2><p>Le paiement pour la réservation {id_reservation} a échoué. La réservation a été annulée.</p>"
                await send_email(client_email, subject, body)

                recent_notifications.append({
                    "id": id_reservation,
                    "message": f"Échec du paiement pour la réservation #{id_reservation}",
                    "type": "error"
                })

            else:
                logger.info(f"   --> Aucune action définie pour l'événement {event}.")
                
        except Exception as e:
            logger.error(f"Erreur lors du traitement du message : {e}")


async def consume_rabbitmq():
    """Boucle d'écoute de RabbitMQ avec système de reconnexion"""
    while True:
        try:
            logger.info("⏳ Connexion à RabbitMQ...")
            connection = await aio_pika.connect_robust(f"amqp://guest:guest@{RABBITMQ_HOST}/")
            
            async with connection:
                channel = await connection.channel()
                exchange = await channel.declare_exchange("hotel.events", aio_pika.ExchangeType.FANOUT, durable=True)
                
                queue = await channel.declare_queue(exclusive=True)
                await queue.bind(exchange)
                
                logger.info("✅ Connecté à RabbitMQ. En attente d'événements...")
                
                await queue.consume(process_message)
                
                # Garder la connexion ouverte
                await asyncio.Future()
                
        except Exception as e:
            logger.error(f"❌ Erreur de connexion RabbitMQ: {e}")
            logger.info("🔄 Nouvelle tentative dans 5 secondes...")
            await asyncio.sleep(5)


@app.on_event("startup")
async def startup_event():
    """Démarre l'écouteur RabbitMQ en arrière-plan au démarrage de FastAPI"""
    asyncio.create_task(consume_rabbitmq())


@app.get("/")
def health_check():
    """Endpoint pour vérifier que le service tourne"""
    return {"status": "ok", "service": "Notification Service"}


@app.get("/notifications")
def get_notifications():
    """Endpoint appelé par React pour afficher les toasts (notifications)"""
    return list(recent_notifications)
