import pika
import time

def start_consumer():
    # On attend 10 secondes que RabbitMQ soit prêt
    time.sleep(10) 
    
    # Connexion au conteneur RabbitMQ
    connection = pika.BlockingConnection(pika.ConnectionParameters(host='rabbitmq'))
    channel = connection.channel()

    # Déclarer la file d'attente
    channel.queue_declare(queue='hotel_events')

    def callback(ch, method, properties, body):
        print(f" [x] Notification reçue : {body.decode()}")

    channel.basic_consume(queue='hotel_events', on_message_callback=callback, auto_ack=True)
    print(' [*] En attente de messages RabbitMQ...')
    channel.start_consuming()

if __name__ == '__main__':
    start_consumer()