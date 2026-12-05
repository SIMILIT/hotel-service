<?php
namespace App\Services;

use PhpAmqpLib\Connection\AMQPStreamConnection;
use PhpAmqpLib\Message\AMQPMessage;
use Illuminate\Support\Facades\Log;

class RabbitMQPublisher
{
    public function publish($eventType, $data)
    {
        try {
            // Connexion à RabbitMQ (le nom 'rabbitmq' est celui du docker-compose)
            $connection = new AMQPStreamConnection(
                env('RABBITMQ_HOST', 'rabbitmq'),
                env('RABBITMQ_PORT', 5672),
                env('RABBITMQ_USER', 'guest'),
                env('RABBITMQ_PASSWORD', 'guest')
            );
            
            $channel = $connection->channel();

            // On déclare un "exchange" (fanout = tous les services abonnés reçoivent le message)
            $channel->exchange_declare('hotel.events', 'fanout', false, true, false);

            // On prépare le message JSON
            $payload = json_encode(array_merge(['event' => $eventType, 'timestamp' => now()->toIso8601String()], $data));
            $message = new AMQPMessage($payload, ['content_type' => 'application/json', 'delivery_mode' => 2]);

            // On publie
            $channel->basic_publish($message, 'hotel.events');
            
            $channel->close();
            $connection->close();
            
            Log::info("RabbitMQ: Événement publié - $eventType", $data);
        } catch (\Exception $e) {
            Log::error("RabbitMQ Publisher Error: " . $e->getMessage());
        }
    }
}