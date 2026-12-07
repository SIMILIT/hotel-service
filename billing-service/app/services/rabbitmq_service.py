import os
import json
import aio_pika

from dotenv import load_dotenv

load_dotenv()

connection = None
channel = None
exchange = None


async def connect_rabbitmq():
    global connection, channel, exchange

    rabbitmq_url = os.getenv("RABBITMQ_URL")

    if not rabbitmq_url:
        raise ValueError("RABBITMQ_URL est absent du fichier .env")

    connection = await aio_pika.connect_robust(rabbitmq_url)

    channel = await connection.channel()

    exchange = await channel.declare_exchange(
        "hotel_events",
        aio_pika.ExchangeType.TOPIC,
        durable=True
    )

    print("Connexion RabbitMQ réussie !")


async def publish_event(routing_key: str, data: dict):
    if exchange is None:
        raise RuntimeError("RabbitMQ n'est pas connecté")

    message = aio_pika.Message(
        body=json.dumps(data).encode("utf-8"),
        delivery_mode=aio_pika.DeliveryMode.PERSISTENT
    )

    await exchange.publish(
        message,
        routing_key=routing_key
    )

    print(f"Événement envoyé : {routing_key}")


async def close_rabbitmq():
    global connection, channel, exchange

    if connection and not connection.is_closed:
        await connection.close()

    connection = None
    channel = None
    exchange = None

    print("Connexion RabbitMQ fermée")