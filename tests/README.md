# Tests — Hotel Services

Ce dossier contient les scripts de test et les résultats expérimentaux du
projet **Hotel Services** (dépôt : https://github.com/SIMILIT/hotel-service.git).

---

## 1. Contenu du dossier

| Fichier                 | Rôle                                                      |
| ----------------------- | --------------------------------------------------------- |
| `test-auth-api.ps1`     | Script de test complet (Windows / PowerShell)             |
| `test-auth-api.sh`      | Script de test complet (Linux / macOS / Git Bash)         |
| `verify-db-charset.ps1` | Vérification ciblée du charset MySQL et des rôles stockés |

---

## 2. Prérequis

- **Docker Desktop** ≥ 24.x (Docker Compose v2)
- **PowerShell** ≥ 5.1 (Windows) ou **bash** (Linux/macOS)
- **curl** (pour le script bash)
- **jq** (pour le script bash uniquement) : `sudo apt install jq` ou `brew install jq`

> Les tests supposent que la stack est démarrée (`docker compose up -d`) et
> que la base a été initialisée (`php artisan migrate --seed`).

---

## 3. Ce que couvrent les tests

1. **Santé de l'API** — `GET /api/health` répond `200`
2. **Login administrateur** — `POST /api/login` renvoie le rôle `Administrateur`
3. **Login réceptionniste** — `POST /api/login` renvoie le rôle `Réceptionniste`
4. **Régression encodage UTF-8** — le rôle reçu ne doit **pas** contenir `Ã©`
   mais bien `é` (bug historique corrigé, voir section 6)
5. **Mauvais mot de passe** — la requête est rejetée (HTTP 401 ou 422)
6. **Charset de la base** — `SHOW CREATE TABLE utilisateur` contient `utf8mb4`
7. **Hex du rôle en base** — `HEX(role)` contient `C3A9` (é UTF-8) et non
   `C383C2A9` (double encodage)

---

## 4. Lancer les tests

### 4.1 Windows / PowerShell

```powershell
cd tests
.\test-auth-api.ps1
```

Sortie attendue : 7 lignes `[PASS]` et un résumé `Réussis : 7 / Échoués : 0`.
Le script retourne un code de sortie `0` si tous les tests passent, `1` sinon.

### 4.2 Linux / macOS / Git Bash

```bash
cd tests
chmod +x test-auth-api.sh
./test-auth-api.sh
```

### 4.3 Vérification ciblée de la base

```powershell
cd tests
.\verify-db-charset.ps1
```

Ce script affiche le charset de la table, les rôles stockés en texte et en
hexadécimal, et interprète les valeurs.

---

## 5. Configuration des tests

Les constantes en tête de chaque script peuvent être adaptées à votre
environnement :

| Variable       | Valeur par défaut           | Description                   |
| -------------- | --------------------------- | ----------------------------- |
| `API_BASE`     | `http://127.0.0.1:8001/api` | URL de base de l'API auth     |
| `DB_NAME`      | `auth_db`                   | Nom de la base MySQL          |
| `DB_USER`      | `root`                      | Utilisateur MySQL             |
| `DB_PASS`      | `rootpassword`              | Mot de passe MySQL            |
| `DB_CONTENEUR` | `auth-db`                   | Nom du conteneur MySQL        |
| `ADMIN_USER`   | `admin`                     | Compte administrateur de test |
| `ADMIN_PASS`   | `123456`                    | Mot de passe administrateur   |
| `RECEP_USER`   | `recep`                     | Compte réceptionniste de test |
| `RECEP_PASS`   | `123456`                    | Mot de passe réceptionniste   |

---

## 6. Bug connu corrigé — mojibake UTF-8 du rôle `Réceptionniste`

### Symptôme

- La connexion **admin** fonctionnait, mais **réceptionniste** ne redirigeait
  pas (page blanche / retour au login).
- `console.log` affichait : `Rôle reçu : "RÃ©ceptionniste"`.

### Cause

Le `é` (UTF-8 : `0xC3 0xA9`) était interprété comme deux caractères Latin-1
(`Ã` + `©`). `Administrateur` ne contenant pas d'accent, il n'était pas
affecté.

### Correctif appliqué

1. Ajout de `DB_CHARSET=utf8mb4` et `DB_COLLATION=utf8mb4_unicode_ci` dans
   `services/auth-service/.env`.
2. Vérification de `config/database.php` (`charset` / `collation`).
3. `ALTER TABLE utilisateur CONVERT TO CHARACTER SET utf8mb4`.
4. Réinsertion des rôles via `php artisan tinker`.
5. `php artisan config:clear` + redémarrage du conteneur.
6. Filet de sécurité frontend : normalisation du rôle dans `LoginPage.js`
   (`toLowerCase()` + suppression des accents + correction du mojibake).

### Test de non-régression

Le test n°4 (`Régression encodage UTF-8`) échoue si le rôle renvoyé contient
`Ã©`. Il doit passer pour valider le correctif.

---

## 7. Résultats expérimentaux

Les sorties console, tableaux récapitulatifs et captures d'écran sont
consignés dans [`RESULTS.md`](RESULTS.md).

---

## 8. Dépannage des tests

| Problème                             | Cause probable                 | Solution                                   |
| ------------------------------------ | ------------------------------ | ------------------------------------------ |
| `Endpoint indisponible` (test 1)     | API non démarrée               | `docker compose up -d`                     |
| `Login réceptionniste` échoue        | Bug d'encodage non corrigé     | Voir section 6                             |
| `Mauvais mot de passe rejeté` échoue | API renvoie 200 au lieu de 401 | Vérifier `AuthController::login`           |
| `Charset table` échoue               | Table en `latin1` ou `utf8`    | `ALTER TABLE ... CONVERT TO utf8mb4`       |
| `HEX(role)` échoue                   | Données déjà corrompues        | Réinsérer les rôles via `tinker`           |
| `jq: command not found` (bash)       | `jq` non installé              | `sudo apt install jq` ou `brew install jq` |

---

**Dépôt :** https://github.com/SIMILIT/hotel-service.git
