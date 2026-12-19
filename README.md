# Hotel Services — Plateforme de gestion hôtelière

Application web de gestion hôtelière composée d'un frontend **React** et de
plusieurs microservices **Laravel** connectés à **MySQL**, orchestrés avec
**Docker Compose**.

- **Dépôt GitHub :** https://github.com/SIMILIT/hotel-service.git

---

## 1. Architecture

```
hotel-service/
├── frontend/                      # Application React (Vite)
├── services/
│   ├── auth-service/              # API Laravel — authentification
│   ├── billing-service/           # API Laravel — facturation
│   ├── core-service/              # API Laravel — cœur métier
│   └── notification-service/      # API Laravel — notifications
├── monitoring/                    # Supervision
├── legacy-db/                     # Base legacy
├── docker-compose.yml
├── .env.example
└── README.md
```

**Services Docker principaux :**

| Service                | Rôle                           | Port hôte |
| ---------------------- | ------------------------------ | --------- |
| `auth-service`         | API Laravel (authentification) | 8001      |
| `billing-service`      | API Laravel (facturation)      | 8002      |
| `core-service`         | API Laravel (cœur métier)      | 8003      |
| `notification-service` | API Laravel (notifications)    | 8004      |
| `auth-db`              | MySQL 8 (base `auth_db`)       | 3306      |
| `frontend`             | React (Vite)                   | 5173      |

> Les ports indiqués sont ceux utilisés par défaut ; vérifiez `docker-compose.yml`
> pour les valeurs exactes de votre configuration.

**Rôles gérés :** `Administrateur`, `Réceptionniste`.

---

## 2. Prérequis

- **Docker Desktop** ≥ 24.x (avec Docker Compose v2)
- **Node.js** ≥ 18.x et **npm** ≥ 9.x (pour le frontend en mode développement)
- **PHP** ≥ 8.2 et **Composer** ≥ 2.x (uniquement si Laravel est lancé hors Docker)
- **Git**

Vérification rapide :

```bash
docker --version
docker compose version
node --version
npm --version
git --version
```

---

## 3. Installation

### 3.1 Cloner le dépôt

```bash
git clone https://github.com/SIMILIT/hotel-service.git
cd hotel-service
```

### 3.2 Créer les fichiers d'environnement

```bash
# À la racine (variables partagées par Docker Compose)
cp .env.example .env

# Pour chaque microservice Laravel
cp services/auth-service/.env.example services/auth-service/.env
cp services/billing-service/.env.example services/billing-service/.env
cp services/core-service/.env.example services/core-service/.env
cp services/notification-service/.env.example services/notification-service/.env

# Pour le frontend
cp frontend/.env.example frontend/.env
```

> Si certains fichiers `.env.example` n'existent pas, créez directement les
> `.env` correspondants avec le contenu de la section 4.

### 3.3 Construire et démarrer les conteneurs

```bash
docker compose build
docker compose up -d
```

Vérifier que tous les services tournent :

```bash
docker compose ps
```

### 3.4 Initialiser la base de données

```bash
# Migrations + seed pour chaque microservice Laravel
docker exec -it auth-service php artisan migrate --seed
docker exec -it billing-service php artisan migrate --seed
docker exec -it core-service php artisan migrate --seed
docker exec -it notification-service php artisan migrate --seed

# Vider les caches de configuration
for s in auth-service billing-service core-service notification-service; do
  docker exec -it $s php artisan config:clear
  docker exec -it $s php artisan cache:clear
done
```

### 3.5 Installer les dépendances frontend (mode dev)

```bash
cd frontend
npm install
cd ..
```

---

## 4. Configuration

### 4.1 `services/auth-service/.env`

Variables critiques à vérifier :

```dotenv
APP_NAME=Laravel
APP_ENV=local
APP_KEY=base64:...              # généré via `php artisan key:generate`
APP_DEBUG=true
APP_URL=http://localhost

DB_CONNECTION=mysql
DB_HOST=auth-db
DB_PORT=3306
DB_DATABASE=auth_db
DB_USERNAME=root
DB_PASSWORD=rootpassword

# ⚠️ Indispensable pour éviter le mojibake UTF-8 (ex: "RÃ©ceptionniste")
DB_CHARSET=utf8mb4
DB_COLLATION=utf8mb4_unicode_ci

SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=database
```

> **Important :** si les lignes `DB_*` sont commentées dans votre `.env`,
> vérifiez que `docker-compose.yml` injecte bien ces variables via la section
> `environment:` du service `auth-service`. Sinon Laravel retombe sur les
> valeurs par défaut (`127.0.0.1`, `forge`…) et la connexion échoue.

### 4.2 `frontend/.env`

```dotenv
VITE_API_URL=http://127.0.0.1:8001/api
```

### 4.3 `services/auth-service/config/database.php`

La connexion `mysql` doit contenir :

```php
'charset'   => env('DB_CHARSET', 'utf8mb4'),
'collation' => env('DB_COLLATION', 'utf8mb4_unicode_ci'),
```

### 4.4 Charset de la base de données

Le charset de la table `utilisateur` **doit** être `utf8mb4` pour que le rôle
`Réceptionniste` (avec accent) soit stocké et renvoyé correctement.

Vérification :

```bash
docker exec -it auth-db mysql -u root -prootpassword \
  -e "SHOW CREATE TABLE auth_db.utilisateur\G"
```

La sortie doit contenir `DEFAULT CHARSET=utf8mb4`. Sinon :

```bash
docker exec -it auth-db mysql -u root -prootpassword \
  -e "ALTER TABLE auth_db.utilisateur CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

Puis réinsérer les rôles propres :

```bash
docker exec -it auth-service php artisan tinker
>>> \App\Models\User::where('nomUtilisateur', 'recep')->update(['role' => 'Réceptionniste']);
>>> \App\Models\User::where('nomUtilisateur', 'admin')->update(['role' => 'Administrateur']);
>>> exit
```

Puis vider les caches et redémarrer :

```bash
docker exec -it auth-service php artisan config:clear
docker exec -it auth-service php artisan cache:clear
docker compose restart auth-service
```

---

## 5. Exécution

### 5.1 Tout lancer via Docker Compose

```bash
docker compose up -d
```

Accès :

- **Frontend** : http://localhost:5173
- **API auth** : http://localhost:8001/api
- **API billing** : http://localhost:8002/api
- **API core** : http://localhost:8003/api
- **API notification** : http://localhost:8004/api
- **MySQL** : `localhost:3306` (utilisateur `root`, mot de passe `rootpassword`)

### 5.2 Frontend en mode développement (hors Docker)

```bash
cd frontend
npm run dev
```

### 5.3 Comptes de test (après seed)

| Utilisateur | Mot de passe | Rôle             | Redirection attendue     |
| ----------- | ------------ | ---------------- | ------------------------ |
| `admin`     | `123456`     | `Administrateur` | `/AdminDashboard`        |
| `recep`     | `123456`     | `Réceptionniste` | `/ReceptionistDashboard` |

### 5.4 Arrêt des services

```bash
docker compose down          # arrête et supprime les conteneurs
docker compose down -v       # + supprime les volumes (réinitialise la base)
```

---

## 6. Déploiement

Les fichiers nécessaires au déploiement sont fournis dans le dépôt :

- `docker-compose.yml` — orchestration de tous les services
- `services/*/Dockerfile` — images PHP/Laravel pour chaque microservice
- `frontend/Dockerfile` — image Node + build Vite
- `.dockerignore` — exclusion des `node_modules`, `vendor`, `.git`

Commandes de déploiement :

```bash
docker compose build --no-cache
docker compose up -d
docker compose logs -f auth-service
```

---

**Dépôt :** https://github.com/SIMILIT/hotel-service.git