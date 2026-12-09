<#
  Reglas de Firewall de Windows para el middleware de a2. PowerShell COMO ADMINISTRADOR.

  ENTRADA (lo único que se abre):
    443/TCP  solo desde la IP del servidor de E-Winet  → nginx (HTTPS)
    80/TCP   solo mientras se emite/renueva el certificado con win-acme (HTTP-01)  [opcional, ver -Abrir80]
  El puerto del servicio Node (4100) y el de la base de datos NO se abren: solo escuchan en 127.0.0.1.

  Uso:  .\firewall.ps1 -IpEwinet 190.111.120.55
        .\firewall.ps1 -IpEwinet 190.111.120.55 -Abrir80      # al emitir/renovar el certificado
        .\firewall.ps1 -Quitar80                              # cerrar el 80 otra vez
#>
param(
  [string] $IpEwinet = '190.111.120.55',
  [switch] $Abrir80,
  [switch] $Quitar80
)
$ErrorActionPreference = 'Stop'

function Reemplazar-Regla($nombre, $puerto, $remoto) {
  Get-NetFirewallRule -DisplayName $nombre -ErrorAction SilentlyContinue | Remove-NetFirewallRule
  New-NetFirewallRule -DisplayName $nombre -Direction Inbound -Action Allow -Protocol TCP -LocalPort $puerto -RemoteAddress $remoto -Profile Any | Out-Null
  Write-Host "✔ $nombre  (TCP $puerto ← $remoto)"
}

if ($Quitar80) {
  Get-NetFirewallRule -DisplayName 'E-Winet MW a2 · HTTP 80 (certificado)' -ErrorAction SilentlyContinue | Remove-NetFirewallRule
  Write-Host '✔ Puerto 80 cerrado'
  return
}

Reemplazar-Regla 'E-Winet MW a2 · HTTPS 443 (solo VPS E-Winet)' 443 $IpEwinet
if ($Abrir80) { Reemplazar-Regla 'E-Winet MW a2 · HTTP 80 (certificado)' 80 'Any' }

# Verificación: la base de datos NO debe estar abierta a internet.
# 12005/12006 = servidor DBISAM de a2 (a2Server.exe). Si otros equipos de la oficina usan a2 contra esta VM,
# el 12005 puede estar abierto, pero SOLO para la red local; nunca para "Any" ni hacia internet.
$expuestos = Get-NetFirewallRule -Direction Inbound -Action Allow -Enabled True | ForEach-Object {
  $regla = $_
  $_ | Get-NetFirewallPortFilter | Where-Object { $_.LocalPort -match '^(12005|12006|1433|1434|3050|5432|3306|4100)$' } |
    ForEach-Object { [pscustomobject]@{ Regla = $regla.DisplayName; Puerto = $_.LocalPort; Desde = (($regla | Get-NetFirewallAddressFilter).RemoteAddress -join ',') } }
}
if ($expuestos) {
  Write-Warning 'Hay reglas de ENTRADA que abren puertos de base de datos o del servicio (12005/12006 de a2, 1433/1434/3050/5432/3306, 4100). Revíselas: ninguna debe permitir "Any" ni direcciones de internet.'
  $expuestos | Format-Table -AutoSize
} else {
  Write-Host '✔ Ninguna regla de entrada abre la base de datos ni el puerto 4100'
}
