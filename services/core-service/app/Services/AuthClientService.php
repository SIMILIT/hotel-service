<?php
namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AuthClientService
{
    protected $baseUrl;

    public function __construct()
    {
        // Nom du conteneur Docker défini dans docker-compose
        $this->baseUrl = "http://auth-service:8000/api"; 
    }

    public function findByIdentity($identite)
    {
        try {
            $response = Http::timeout(10)->get("{$this->baseUrl}/clients/search", [
                'identite' => $identite
            ]);
            
            if ($response->successful()) {
                return $response->json();
            }
            return null;
        } catch (\Exception $e) {
            Log::error("AuthClient (search): " . $e->getMessage());
            return null;
        }
    }

    public function createClient(array $data)
    {
        try {
            $response = Http::timeout(10)->post("{$this->baseUrl}/clients", $data);
            if ($response->successful()) {
                return $response->json()['client'];
            }
            Log::error("AuthClient (create): " . $response->body());
            return null;
        } catch (\Exception $e) {
            Log::error("AuthClient (create): " . $e->getMessage());
            return null;
        }
    }
    
    public function updateClient($idClient, array $data)
    {
        try {
            $response = Http::timeout(10)->put("{$this->baseUrl}/clients/{$idClient}", $data);
            return $response->successful() ? $response->json()['client'] : null;
        } catch (\Exception $e) {
            Log::error("AuthClient (update): " . $e->getMessage());
            return null;
        }
    }

    public function getClient($idClient)
    {
        try {
            $response = Http::timeout(10)->get("{$this->baseUrl}/clients/{$idClient}");
            
            if ($response->successful()) {
                return $response->json();
            }
            return null;
        } catch (\Exception $e) {
            Log::error("Erreur AuthClient (getClient): " . $e->getMessage());
            return null;
        }
    }
}