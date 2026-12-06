<?php

namespace App\Console\Commands;

use App\Models\Client;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use PhpAmqpLib\Connection\AMQPStreamConnection;
use PhpAmqpLib\Message\AMQPMessage;

class ListenReservationsCommand extends Command
{
    protected $signature = 'rabbit:listen-reservations';
    protected $description = 'Ecoute RabbitMQ et met a jour nbSejours des clients';

    // Evenements qui comptent comme un sejour (a ajuster avec l'equipe)
    private array $countEvents = ['reservation.created'];

    public function handle()
    {
        $exchange = 'hotel.events';
        $queue = 'auth.reservations';

        $connection = $this->connect();
        $channel = $connection->channel();

        // ASSUMPTION: l'exchange est de type fanout (a verifier dans RabbitMQPublisher.php)
        $channel->exchange_declare($exchange, 'fanout', false, true, false);
        $channel->queue_declare($queue, false, true, false, false);
        $channel->queue_bind($queue, $exchange);
        $channel->basic_qos(null, 1, null);

        $this->info("En ecoute sur la queue $queue ...");

        $channel->basic_consume($queue, '', false, false, false, false, function (AMQPMessage $msg) {
            $this->process($msg);
        });

        while ($channel->is_consuming()) {
            $channel->wait();
        }

        $channel->close();
        $connection->close();
    }

    private function process(AMQPMessage $msg): void
    {
        try {
            $body = json_decode($msg->getBody(), true) ?? [];

            $event = $body['event'] ?? $body['type'] ?? $body['event_type'] ?? $body['eventType'] ?? null;
            $data = $body['data'] ?? $body['payload'] ?? $body;

            if ($event === null) {
                Log::warning('Auth consumer: type d\'evenement introuvable', ['raw' => $msg->getBody()]);
                $msg->ack();
                return;
            }

            if (!in_array($event, $this->countEvents, true)) {
                $msg->ack(); // evenement qui ne nous concerne pas
                return;
            }

            $idClient = $data['idClient'] ?? $data['id_client'] ?? $data['client_id'] ?? $data['clientId'] ?? null;

            if (!$idClient) {
                Log::warning('Auth consumer: idClient introuvable', ['raw' => $msg->getBody()]);
                $msg->ack();
                return;
            }

            $updated = Client::where('idClient', $idClient)->increment('nbSejours');

            Log::info("Auth consumer: nbSejours +1 pour le client $idClient (lignes: $updated)");
            $this->line("[$event] client $idClient -> nbSejours +1");

            $msg->ack();
        } catch (\Throwable $e) {
            Log::error('Auth consumer error: ' . $e->getMessage());
            $msg->nack(false, false);
        }
    }

    private function connect(): AMQPStreamConnection
    {
        for ($i = 1; $i <= 15; $i++) {
            try {
                return new AMQPStreamConnection(
                    env('RABBITMQ_HOST', 'rabbitmq'),
                    env('RABBITMQ_PORT', 5672),
                    env('RABBITMQ_USER', 'guest'),
                    env('RABBITMQ_PASSWORD', 'guest')
                );
            } catch (\Throwable $e) {
                $this->warn("RabbitMQ pas encore pret ($i/15)...");
                sleep(4);
            }
        }

        throw new \RuntimeException('Impossible de se connecter a RabbitMQ');
    }
}
