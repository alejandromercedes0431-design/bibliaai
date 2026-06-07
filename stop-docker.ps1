if (!([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    Write-Host "Solicitando permisos de Administrador..."
    Start-Process powershell.exe "-NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`"" -Verb RunAs
    exit
}

Write-Host "=========================================="
Write-Host "    Apagando Docker y liberando RAM...    "
Write-Host "=========================================="

Write-Host "`n1. Deteniendo contenedores de BibliaAI..."
Set-Location -Path "$PSScriptRoot"
docker compose stop

Write-Host "`n2. Apagando servicio de Docker por completo..."
Stop-Service com.docker.service -Force

Write-Host "`n=========================================="
Write-Host " ¡Listo! Docker apagado, RAM liberada.    "
Write-Host " (Esta ventana se cerrará en 5 segundos)  "
Write-Host "=========================================="
Start-Sleep -Seconds 5
