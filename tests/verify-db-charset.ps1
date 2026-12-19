<#
.SYNOPSIS
    Vérifie le charset de la base et l'intégrité UTF-8 des rôles.
#>
$DbConteneur = "auth-db"
$DbUser      = "root"
$DbPass      = "rootpassword"
$DbName      = "auth_db"

Write-Host "=== 1. Charset de la table utilisateur ===" -ForegroundColor Cyan
docker exec -it $DbConteneur mysql -u $DbUser -p$DbPass `
  -e "SHOW CREATE TABLE $DbName.utilisateur\G"

Write-Host "`n=== 2. Rôles stockés (texte + HEX) ===" -ForegroundColor Cyan
docker exec -it $DbConteneur mysql -u $DbUser -p$DbPass `
  -e "SELECT nomUtilisateur, role, HEX(role) AS hex_role FROM $DbName.utilisateur;"

Write-Host "`n=== 3. Interprétation ===" -ForegroundColor Cyan
Write-Host "HEX attendu pour 'Réceptionniste' : 52 C3A9 63657074696F6E6E69737465"
Write-Host "- Si HEX contient 'C3A9'            -> stockage UTF-8 correct"
Write-Host "- Si HEX contient 'C383C2A9'        -> double encodage (mojibake)"
Write-Host "- Si HEX contient 'E9' seul         -> stockage Latin-1"