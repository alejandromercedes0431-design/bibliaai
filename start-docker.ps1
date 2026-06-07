if (!([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    Write-Host "Solicitando permisos de Administrador..."
    Start-Process powershell.exe "-NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`"" -Verb RunAs
    exit
}

Write-Host "=========================================="
Write-Host "   Iniciando Docker en Modo Ligero...     "
Write-Host "=========================================="

Write-Host "`n1. Iniciando servicio de Docker (sin app)..."
Start-Service com.docker.service
Start-Sleep -Seconds 5

Write-Host "2. Iniciando PostgreSQL y Redis de BibliaAI..."
Set-Location -Path "$PSScriptRoot"
docker compose up -d

Write-Host "`n=========================================="
Write-Host " PostgreSQL corriendo en: localhost:5432  "
Write-Host " Redis     corriendo en: localhost:6379  "
Write-Host " RAM usada: ~350MB total                  "
Write-Host "=========================================="
Start-Sleep -Seconds 5
