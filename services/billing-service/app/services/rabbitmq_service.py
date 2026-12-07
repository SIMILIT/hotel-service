import os
import json
import aio_pika
import asyncio

from dotenv import load_dotenv
from app.database import SessionLocal
from app.models.facture import Facture

load_dotenv()

connection = None
channel = None
exchange = None


async def connect_rabbitmq():
    global connection, channel, exchange

    rabbitmq_url = os.getenv("RABBITMQ_URL", "amqp://guest:guest@rabbitmq/")

    connection = await aio_pika.connect_robust(rabbitmq_url)
    channel = await connection.channel()

    # ✅ On écoute sur le bon exchange (FANOUT)
    exchange = await channel.declare_exchange(
        "hotel.events",               
        aio_pika.ExchangeType.FANOUT, 
        durable=True
    )

    print("✅ Connexion RabbitMQ réussie (Exchange: hotel.events) !")


async def publish_event(routing_key: str, data: dict):
    if exchange is None:
        raise RuntimeError("RabbitMQ n'est pas connecté")

    # 👇 LA CORRECTION EST ICI : On force l'ajout de la clé "event"
    payload = data.copy()
    if "event" not in payload:
        payload["event"] = routing_key

    message = aio_pika.Message(
        body=json.dumps(payload).encode("utf-8"), # 👈 On envoie 'payload' au lieu de 'data'
        delivery_mode=aio_pika.DeliveryMode.PERSISTENT
    )

    await exchange.publish(
        message,
        routing_key=routing_key
    )

    print(f"📤 Événement envoyé : {routing_key}")


async def consume_reservations():
    """Écoute les réservations pour créer les factures automatiquement"""
    if channel is None:
        print("❌ Impossible de démarrer le consumer : RabbitMQ non connecté.")
        return

    queue = await channel.declare_queue(exclusive=True)
    await queue.bind(exchange)

    async def process_message(message: aio_pika.IncomingMessage):
        async with message.process():
            try:
                data = json.loads(message.body.decode())
                event = data.get("event")
                
                if event == "reservation.created":
                    print(f"📥 Facture à générer pour la réservation {data.get('idReservation')}")
                    
                    # 👇 On récupère le prix envoyé par Laravel (total_price)
                    montant = data.get("total_price", 0.00)
                    
                    db = SessionLocal()
                    try:
                        nouvelle_facture = Facture(
                            idClient=data.get("idClient"),
                            idReservation=data.get("idReservation"),
                            montant_total=montant,
                            statut="En attente"
                        )
                        db.add(nouvelle_facture)
                        db.commit()
                        print(f"✅ Facture créée avec succès pour la réservation {data.get('idReservation')} - Montant: {montant} DH")
                    except Exception as db_err:
                        db.rollback()
                        print(f"❌ Erreur insertion DB : {db_err}")
                    finally:
                        db.close()
                        
            except Exception as e:
                print(f"❌ Erreur lors du traitement du message : {e}")

    await queue.consume(process_message)
    print("👂 En attente d'événements RabbitMQ (reservation.created)...")
    await asyncio.Future() # Garde la connexion ouverte


async def close_rabbitmq():
    global connection, channel, exchange

    if connection and not connection.is_closed:
        await connection.close()

    connection = None
    channel = None
    exchange = None
    print("Connexion RabbitMQ fermée")