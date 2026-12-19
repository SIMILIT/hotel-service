#!/usr/bin/env bash
# Script de test de l'API d'authentification (auth-service).
# Usage : ./test-auth-api.sh

set -u

API_BASE="http://127.0.0.1:8001/api"
DB_NAME="auth_db"
DB_USER="root"
DB_PASS="rootpassword"
DB_CONTENEUR="auth-db"

ADMIN_USER="admin";  ADMIN_PASS="123456"
RECEP_USER="recep";  RECEP_PASS="123456"

PASSED=0
FAILED=0

pass() { PASSED=$((PASSED+1)); echo -e "\033[32m[PASS]\033[0m $1"; [ -n "${2:-}" ] && echo "       $2"; }
fail() { FAILED=$((FAILED+1)); echo -e "\033[31m[FAIL]\033[0m $1"; [ -n "${2:-}" ] && echo "       $2"; }

login() {
  local user="$1" pass="$2"
  curl -s -o /tmp/login_body.json -w "%{http_code}" \
    -X POST "$API_BASE/login" \
    -H "Content-Type: application/json" \
    -d "{\"nomUtilisateur\":\"$user\",\"motDePasse\":\"$pass\"}"
}

echo ""
echo "=== Tests API auth-service ==="
echo "API : $API_BASE"
echo ""

# 1. Santé API
code=$(curl -s -o /tmp/health.json -w "%{http_code}" "$API_BASE/health" || echo "000")
if [ "$code" = "200" ]; then
  pass "1. Santé API (GET /api/health)" "HTTP $code"
else
  fail "1. Santé API (GET /api/health)" "HTTP $code"
fi

# 2. Login admin
code=$(login "$ADMIN_USER" "$ADMIN_PASS")
role=$(jq -r '.user.role // empty' /tmp/login_body.json 2>/dev/null)
if [ "$code" = "200" ] && [ "$role" = "Administrateur" ]; then
  pass "2. Login admin" "role=$role"
else
  fail "2. Login admin" "HTTP $code role=$role"
fi

# 3. Login réceptionniste
code=$(login "$RECEP_USER" "$RECEP_PASS")
role=$(jq -r '.user.role // empty' /tmp/login_body.json 2>/dev/null)
if [ "$code" = "200" ] && [ "$role" = "Réceptionniste" ]; then
  pass "3. Login réceptionniste" "role=$role"
else
  fail "3. Login réceptionniste" "HTTP $code role=$role"
fi

# 4. Régression encodage UTF-8
if echo "$role" | grep -q "Ã©"; then
  fail "4. Régression encodage UTF-8" "mojibake détecté : '$role'"
elif echo "$role" | grep -q "é"; then
  pass "4. Régression encodage UTF-8" "role='$role'"
else
  fail "4. Régression encodage UTF-8" "accent absent : '$role'"
fi

# 5. Mauvais mot de passe
code=$(login "$RECEP_USER" "mauvais_mdp")
if [ "$code" = "401" ] || [ "$code" = "422" ]; then
  pass "5. Mauvais mot de passe rejeté" "HTTP $code"
else
  fail "5. Mauvais mot de passe rejeté" "HTTP $code"
fi

# 6. Charset table
out=$(docker exec -i "$DB_CONTENEUR" mysql -u"$DB_USER" -p"$DB_PASS" \
      -e "SHOW CREATE TABLE $DB_NAME.utilisateur\G" 2>/dev/null)
if echo "$out" | grep -q "utf8mb4"; then
  pass "6. Charset table utilisateur = utf8mb4"
else
  fail "6. Charset table utilisateur = utf8mb4"
fi

# 7. Hex du rôle
hex=$(docker exec -i "$DB_CONTENEUR" mysql -u"$DB_USER" -p"$DB_PASS" -N \
      -e "SELECT HEX(role) FROM $DB_NAME.utilisateur WHERE nomUtilisateur='$RECEP_USER';" \
      2>/dev/null | tail -n1 | tr -d '[:space:]')
if echo "$hex" | grep -q "C3A9" && ! echo "$hex" | grep -q "C383C2A9"; then
  pass "7. HEX(role) contient C3A9 (é UTF-8)" "hex=$hex"
else
  fail "7. HEX(role) contient C3A9 (é UTF-8)" "hex=$hex"
fi

echo ""
echo "=== Résumé ==="
echo -e "\033[32mRéussis : $PASSED\033[0m"
echo -e "\033[31mÉchoués : $FAILED\033[0m"

[ "$FAILED" -eq 0 ] && exit 0 || exit 1