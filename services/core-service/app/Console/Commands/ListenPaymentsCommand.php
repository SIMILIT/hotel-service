<?php
namespace App\Console\Commands;

use App\Models\Reservation;
use Illuminate\Console\Command;
use PhpAmqpLib\Connection\AMQPStreamConnection;
use Illuminate\Support\Facades\Log;

class ListenPaymentsCommand extends Command
{
    protected $signature = 'rabbit:listen-payments';
    protected $description = 'Écoute les événements payment.completed et payment.failed';

    public function handle()
    {
        $this->info("Démarrage de l'écoute des paiements...");

        $connection = new AMQPStreamConnection(
            env('RABBITMQ_HOST', 'rabbitmq'),
            5672, 'guest', 'guest'
        );
        $channel = $connection->channel();

        // On se connecte au même exchange
        $channel->exchange_declare('hotel.events', 'fanout', false, true, false);
        
        // On crée une file d'attente exclusive pour ce service
        [$queueName, ,] = $channel->queue_declare('', false, false, true, false);
        $channel->queue_bind($queueName, 'hotel.events');

        $this->info("En attente de messages sur la queue : $queueName");

        $callback = function ($msg) {
            $data = json_decode($msg->body, true);
            $event = $data['event'] ?? '';

            \Log::info("DEBUG CONSUMER - Message reçu : " . json_encode($data)); 


            $this->info("Message reçu : $event");

            if ($event === 'payment.completed' && isset($data['idReservation'])) {
                Reservation::where('idReservation', $data['idReservation'])
                    ->update(['etatReservation' => 'CONFIRMEE']);
                $this->info("Réservation {$data['idReservation']} CONFIRMEE");
            } 
            
            if ($event === 'payment.failed' && isset($data['idReservation'])) {
                Reservation::where('idReservation', $data['idReservation'])
                    ->update(['etatReservation' => 'ANNULEE']);
                $this->info("Réservation {$data['idReservation']} ANNULEE");
            }
        };

        $channel->basic_consume($queueName, '', false, true, false, false, $callback);

        while ($channel->is_consuming()) {
            $channel->wait();
        }
    }
}