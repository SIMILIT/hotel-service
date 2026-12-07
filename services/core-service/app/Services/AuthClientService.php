<?php
namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AuthClientService
{
    protected $baseUrl;

    public function __construct()
    {
        $this->baseUrl = "http://auth-service:8000/api"; 
    }

    public function findByIdentity($identite)
    {
        try {
            $response = Http::timeout(10) // On augmente le timeout
                ->withHeaders(['Accept' => 'application/json']) // 👈 CRUCIAL
                ->get("{$this->baseUrl}/clients/search", [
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
            $response = Http::timeout(10)
                ->withHeaders(['Accept' => 'application/json']) // 👈 CRUCIAL
                ->post("{$this->baseUrl}/clients", $data);

            if ($response->successful()) {
                return $response->json()['client'] ?? null; // 👈 Sécurité si 'client' est null
            }
            
            Log::error("AuthClient (create) a échoué: " . $response->body());
            return null;
        } catch (\Exception $e) {
            Log::error("Erreur AuthClient (create): " . $e->getMessage());
            return null;
        }
    }
    
    public function getClient($idClient)
    {
        try {
            $response = Http::timeout(10)
                ->withHeaders(['Accept' => 'application/json'])
                ->get("{$this->baseUrl}/clients/{$idClient}");
            return $response->successful() ? $response->json() : null;
        } catch (\Exception $e) {
            Log::error("Erreur AuthClient (get): " . $e->getMessage());
            return null;
        }
    }
}