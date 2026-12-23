# Uso:
#   .\sync.ps1                      trae lo ultimo de GitHub (al empezar)
#   .\sync.ps1 "feat(x): mensaje"   commitea todo, trae lo ultimo y sube (al terminar)
param([string]$Message)

Set-Location $PSScriptRoot

function Assert-Git([string]$Step) {
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Fallo: $Step. No se siguio adelante; tus commits locales estan a salvo." -ForegroundColor Red
        exit 1
    }
}

$branch = git branch --show-current
if (-not $branch) { Write-Host 'No estas parado en ninguna rama (o hay un rebase a medias).' -ForegroundColor Red; exit 1 }

$changes = git status --porcelain
if ($changes) {
    git status --short
    if (-not $Message) {
        Write-Host 'Tenes cambios sin commitear. Pasale un mensaje: .\sync.ps1 "feat(x): que hiciste"' -ForegroundColor Yellow
        exit 1
    }
    $answer = Read-Host "Se commitea y sube todo lo de arriba a '$branch'. Seguimos? (s/n)"
    if ($answer -ne 's') { Write-Host 'Cancelado, no se toco nada.'; exit 1 }
    git add -A
    Assert-Git 'git add'
    git commit -m $Message
    Assert-Git 'git commit'
}

git fetch origin
Assert-Git 'git fetch'

git show-ref --verify --quiet "refs/remotes/origin/$branch"
if ($LASTEXITCODE -eq 0) {
    git rebase "origin/$branch"
    if ($LASTEXITCODE -ne 0) {
        Write-Host 'Hay conflictos. Arreglalos, hace "git add" y "git rebase --continue"; o volve atras con "git rebase --abort".' -ForegroundColor Red
        exit 1
    }
}

if ($Message) {
    git push -u origin $branch
    Assert-Git 'git push'
    Write-Host 'Listo: todo subido a GitHub.' -ForegroundColor Green
} else {
    Write-Host 'Listo: tenes lo ultimo de GitHub.' -ForegroundColor Green
    $ahead = git log --oneline "origin/$branch..HEAD"
    if ($ahead) { Write-Host "Ojo, commits sin subir:"; $ahead }
}
