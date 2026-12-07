<#
  Instala el middleware de a2 como SERVICIO DE WINDOWS (arranca solo con la máquina y se
  reinicia si se cae), usando NSSM. Ejecutar en PowerShell COMO ADMINISTRADOR, en la VM.

  Uso:   .\instalar-servicio.ps1 -Carpeta C:\ewinet\middleware-a2 -Nssm C:\tools\nssm\win64\nssm.exe
  Quitar: .\instalar-servicio.ps1 -Carpeta C:\ewinet\middleware-a2 -Nssm C:\tools\nssm\win64\nssm.exe -Quitar
#>
param(
  [Parameter(Mandatory)] [string] $Carpeta,
  [Parameter(Mandatory)] [string] $Nssm,
  [string] $Servicio = 'Ewinet-MiddlewareA2',
  [switch] $Quitar
)
$ErrorActionPreference = 'Stop'

if (-not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  throw 'Ejecute PowerShell como Administrador.'
}
if (-not (Test-Path $Nssm)) { throw "No encuentro nssm.exe en $Nssm" }

if ($Quitar) {
  & $Nssm stop $Servicio confirm 2>$null
  & $Nssm remove $Servicio confirm
  Write-Host "Servicio $Servicio eliminado."
  return
}

$node = (Get-Command node -ErrorAction Stop).Source
$entrada = Join-Path $Carpeta 'dist\index.js'
if (-not (Test-Path $entrada)) { throw "Falta $entrada. Ejecute primero: npm run build" }
if (-not (Test-Path (Join-Path $Carpeta '.env'))) { throw "Falta $Carpeta\.env (copie .env.example y complételo)" }

New-Item -ItemType Directory -Force -Path (Join-Path $Carpeta 'logs'), (Join-Path $Carpeta 'estado') | Out-Null

& $Nssm install $Servicio $node $entrada
& $Nssm set $Servicio AppDirectory $Carpeta
& $Nssm set $Servicio DisplayName 'E-Winet · Middleware de a2 (solo lectura)'
& $Nssm set $Servicio Description 'Lee la base de datos de a2Softway, detecta cambios y los envía a la API de E-Winet.'
& $Nssm set $Servicio Start SERVICE_DELAYED_AUTO_START    # espera a que arranque el motor de base de datos
& $Nssm set $Servicio AppStdout (Join-Path $Carpeta 'logs\servicio.log')
& $Nssm set $Servicio AppStderr (Join-Path $Carpeta 'logs\servicio-error.log')
& $Nssm set $Servicio AppRotateFiles 1
& $Nssm set $Servicio AppRotateOnline 1
& $Nssm set $Servicio AppRotateBytes 20971520              # rota a los 20 MB
& $Nssm set $Servicio AppExit Default Restart              # si el proceso muere, se levanta
& $Nssm set $Servicio AppRestartDelay 5000
& $Nssm set $Servicio AppThrottle 10000
& $Nssm set $Servicio AppStopMethodConsole 20000           # SIGINT: deja terminar el lote en vuelo (hasta 20 s)
& $Nssm set $Servicio AppEnvironmentExtra 'NODE_OPTIONS=--max-old-space-size=2048'

# Cuenta sin privilegios: el servicio no necesita ser administrador ni SYSTEM.
# Si el motor usa autenticación integrada de Windows, cambie por la cuenta que tenga acceso.
& $Nssm set $Servicio ObjectName 'NT AUTHORITY\LocalService'
icacls $Carpeta /grant 'NT AUTHORITY\LocalService:(OI)(CI)M' /T | Out-Null   # modificar: logs y estado
icacls (Join-Path $Carpeta '.env') /inheritance:r /grant:r 'NT AUTHORITY\LocalService:R' 'BUILTIN\Administrators:F' | Out-Null  # el .env solo lo leen ese servicio y los administradores

& $Nssm start $Servicio
Start-Sleep 5
& $Nssm status $Servicio
Write-Host "`nListo. Registro: $Carpeta\logs\servicio.log"
