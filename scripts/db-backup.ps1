# Guarda una copia de la base en backups/ (carpeta ignorada por Git).
# Uso: .\scripts\db-backup.ps1
Set-Location (Join-Path $PSScriptRoot '..')
$file = "backups/authshield_$(Get-Date -Format 'yyyy-MM-dd_HHmmss').dump"
New-Item -ItemType Directory -Force backups | Out-Null

docker compose exec -T authshield-db sh -c 'pg_dump -U $POSTGRES_USER -d $POSTGRES_DB -Fc -f /tmp/backup.dump'
if ($LASTEXITCODE -ne 0) { Write-Host 'Fallo el backup. Esta levantada la base? (docker compose up -d)' -ForegroundColor Red; exit 1 }
docker compose cp authshield-db:/tmp/backup.dump $file
if ($LASTEXITCODE -ne 0) { Write-Host 'No se pudo copiar el backup.' -ForegroundColor Red; exit 1 }
docker compose exec -T authshield-db rm /tmp/backup.dump
Write-Host "Backup guardado en $file" -ForegroundColor Green
