# REEMPLAZA los datos de la base local por los de un backup.
# Uso: .\scripts\db-restore.ps1 backups\archivo.dump
param([Parameter(Mandatory = $true)][string]$File)

if (-not (Test-Path $File)) { Write-Host "No existe $File" -ForegroundColor Red; exit 1 }
$File = (Resolve-Path $File).Path
Set-Location (Join-Path $PSScriptRoot '..')

$answer = Read-Host 'Esto pisa los datos actuales de la base local. Escribi "si" para seguir'
if ($answer -ne 'si') { Write-Host 'Cancelado.'; exit 1 }

docker compose cp $File authshield-db:/tmp/restore.dump
if ($LASTEXITCODE -ne 0) { Write-Host 'No se pudo copiar. Esta levantada la base? (docker compose up -d)' -ForegroundColor Red; exit 1 }
docker compose exec -T authshield-db sh -c 'pg_restore -U $POSTGRES_USER -d $POSTGRES_DB --clean --if-exists --no-owner --single-transaction /tmp/restore.dump'
$result = $LASTEXITCODE
docker compose exec -T authshield-db rm /tmp/restore.dump
if ($result -ne 0) { Write-Host 'Fallo la restauracion; la base quedo como estaba.' -ForegroundColor Red; exit 1 }
Write-Host 'Base restaurada.' -ForegroundColor Green
