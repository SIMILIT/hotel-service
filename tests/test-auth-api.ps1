<#
.SYNOPSIS
    Script de test de l'API d'authentification (auth-service).
.DESCRIPTION
    Couvre : santé API, login admin, login réceptionniste, régression encodage
    UTF-8, mauvais mot de passe, charset DB, hex du rôle.
.EXAMPLE
    .\test-auth-api.ps1
#>

$ErrorActionPreference = "Continue"

# ---- Configuration ----
$ApiBase     = "http://127.0.0.1:8001/api"
$DbName      = "auth_db"
$DbUser      = "root"
$DbPass      = "rootpassword"
$DbConteneur = "auth-db"

$AdminUser = "admin"
$AdminPass = "123456"
$RecepUser = "recep"
$RecepPass = "123456"

# ---- Compteurs ----
$script:Passed  = 0
$script:Failed  = 0
$script:Results = @()

function Write-Result {
    param([string]$Name, [bool]$Ok, [string]$Detail = "")
    if ($Ok) {
        $script:Passed++
        Write-Host "[PASS] $Name" -ForegroundColor Green
    } else {
        $script:Failed++
        Write-Host "[FAIL] $Name" -ForegroundColor Red
    }
    if ($Detail) { Write-Host "       $Detail" -ForegroundColor DarkGray }
    $script:Results += [pscustomobject]@{
        Test   = $Name
        Statut = if ($Ok) { "PASS" } else { "FAIL" }
        Detail = $Detail
    }
}

function Invoke-Login {
    param([string]$Username, [string]$Password)
    $body = @{ nomUtilisateur = $Username; motDePasse = $Password } | ConvertTo-Json
    try {
        $resp = Invoke-RestMethod -Uri "$ApiBase/login" -Method Post `
                -Body $body -ContentType "application/json" -ErrorAction Stop
        return @{ Ok = $true; Status = 200; Data = $resp }
    } catch {
        $status = $_.Exception.Response.StatusCode.value__
        return @{ Ok = $false; Status = $status; Data = $null }
    }
}

Write-Host "`n=== Tests API auth-service ===" -ForegroundColor Cyan
Write-Host "API : $ApiBase`n"

# ---- Test 1 : santé API ----
try {
    $health = Invoke-RestMethod -Uri "$ApiBase/health" -Method Get -ErrorAction Stop
    Write-Result "1. Santé API (GET /api/health)" $true "Réponse : $($health | ConvertTo-Json -Compress)"
} catch {
    Write-Result "1. Santé API (GET /api/health)" $false "Endpoint indisponible : $($_.Exception.Message)"
}

# ---- Test 2 : login admin ----
$r = Invoke-Login $AdminUser $AdminPass
$okAdmin = $r.Ok -and $r.Data.user.role -eq "Administrateur"
Write-Result "2. Login admin" $okAdmin "role=$($r.Data.user.role) status=$($r.Status)"

# ---- Test 3 : login réceptionniste ----
$r = Invoke-Login $RecepUser $RecepPass
$roleRecep = $r.Data.user.role
$okRecep = $r.Ok -and $roleRecep -eq "Réceptionniste"
Write-Result "3. Login réceptionniste" $okRecep "role=$roleRecep status=$($r.Status)"

# ---- Test 4 : régression encodage UTF-8 ----
$contientMojibake = $roleRecep -match "Ã©"
$contientAccent   = $roleRecep -match "é"
$okEncoding = (-not $contientMojibake) -and $contientAccent
Write-Result "4. Régression encodage UTF-8 (rôle sans mojibake)" $okEncoding `
    "role='$roleRecep' | mojibake=$contientMojibake | accent=$contientAccent"

# ---- Test 5 : mauvais mot de passe ----
$r = Invoke-Login $RecepUser "mauvais_mdp"
$okBadPwd = (-not $r.Ok) -and ($r.Status -in 401, 422)
Write-Result "5. Mauvais mot de passe rejeté" $okBadPwd "status=$($r.Status)"

# ---- Test 6 : charset de la table ----
try {
    $sql = "SHOW CREATE TABLE $DbName.utilisateur\G"
    $out = docker exec -it $DbConteneur mysql -u $DbUser -p$DbPass -e $sql 2>$null
    $flat = ($out -join " ") -replace "\s+"," "
    $okCharset = $flat -match "utf8mb4"
    Write-Result "6. Charset table utilisateur = utf8mb4" $okCharset `
        "extrait=$($flat.Substring(0, [Math]::Min(120, $flat.Length)))"
} catch {
    Write-Result "6. Charset table utilisateur = utf8mb4" $false $_.Exception.Message
}

# ---- Test 7 : hex du rôle en base ----
try {
    $sql = "SELECT HEX(role) AS h FROM $DbName.utilisateur WHERE nomUtilisateur='$RecepUser';"
    $hex = (docker exec -it $DbConteneur mysql -u $DbUser -p$DbPass -N -e $sql 2>$null | Select-Object -Last 1).Trim()
    $okHex = $hex -match "C3A9" -and ($hex -notmatch "C383C2A9")
    Write-Result "7. HEX(role) contient C3A9 (é UTF-8)" $okHex "hex=$hex"
} catch {
    Write-Result "7. HEX(role) contient C3A9 (é UTF-8)" $false $_.Exception.Message
}

# ---- Résumé ----
Write-Host "`n=== Résumé ===" -ForegroundColor Cyan
Write-Host "Réussis : $($script:Passed)" -ForegroundColor Green
Write-Host "Échoués : $($script:Failed)" -ForegroundColor Red

$script:Results | Format-Table -AutoSize

if ($script:Failed -gt 0) { exit 1 } else { exit 0 }