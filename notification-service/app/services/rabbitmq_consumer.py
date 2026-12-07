
import os
import json
import asyncio
import aio_pika

from dotenv import load_dotenv
from app.services.email_service import EmailService

load_dotenv()

RABBITMQ_URL = os.getenv("RABBITMQ_URL")


async def process_message(message: aio_pika.IncomingMessage):
    async with message.process():
        try:
            data = json.loads(message.body.decode("utf-8"))

            event = message.routing_key

            print(f"Événement reçu : {event}")
            print(f"Données : {data}")

            if event == "payment.completed":
                subject = "Confirmation de paiement"
                content = (
                    f"Votre paiement a été réussi.\n"
                    f"Facture : {data.get('facture_id')}\n"
                    f"Montant : {data.get('montant')} DH"
                )

            elif event == "payment.failed":
                subject = "Échec du paiement"
                content = (
                    f"Votre paiement a échoué.\n"
                    f"Facture : {data.get('facture_id')}\n"
                    f"Veuillez réessayer."
                )

            else:
                print("Événement non reconnu")
                return

            # Pour le moment, adresse de test
            recipient = os.getenv("NOTIFICATION_TEST_EMAIL")

            if not recipient:
                print("Adresse email de test absente du fichier .env")
                return

            result = await EmailService.send_email(
                recipient,
                subject,
                content
            )

            print("Résultat email :", result)

        except Exception as e:
            print("Erreur traitement message :", str(e))
            raise


async def start_consumer():
    if not RABBITMQ_URL:
        raise ValueError("RABBITMQ_URL absent du fichier .env")

    connection = await aio_pika.connect_robust(RABBITMQ_URL)

    channel = await connection.channel()

    exchange = await channel.declare_exchange(
        "hotel_events",
        aio_pika.ExchangeType.TOPIC,
        durable=True
    )

    queue = await channel.declare_queue(
        "notification_queue",
        durable=True
    )

    await queue.bind(exchange, routing_key="payment.completed")
    await queue.bind(exchange, routing_key="payment.failed")

    print("Notification Service connecté à RabbitMQ")
    print("En attente des événements de paiement...")

    await queue.consume(process_message)

    try:
        await asyncio.Future()
    finally:
        await connection.close()
if __name__ == "__main__":
    asyncio.run(start_consumer())