<#
  Instala el middleware de a2 como SERVICIO DE WINDOWS con NSSM: arranca solo con la máquina y se levanta
  si se cae. Ejecutar en PowerShell COMO ADMINISTRADOR, en la VM. Compatible con PowerShell 2.0
  (Windows Server 2008 R2).

  Uso (cuenta sin privilegios LocalService; sirve si la carpeta de datos de a2 está en un disco de esta VM):
    .\deploy\instalar-servicio.ps1 -Carpeta C:\ewinet\middleware-a2 -Node C:\ewinet\node\node.exe -Nssm C:\ewinet\nssm\win64\nssm.exe

  Con una cuenta propia (obligatorio si los datos de a2 están en una carpeta compartida de OTRO servidor,
  porque LocalService no entra a recursos de red). Pide la contraseña sin mostrarla:
    .\deploy\instalar-servicio.ps1 -Carpeta C:\ewinet\middleware-a2 -Node C:\ewinet\node\node.exe -Nssm C:\ewinet\nssm\win64\nssm.exe -Cuenta 'DOMINIO\ewinet-lector'

  Quitar:
    .\deploy\instalar-servicio.ps1 -Carpeta C:\ewinet\middleware-a2 -Nssm C:\ewinet\nssm\win64\nssm.exe -Quitar
#>
param(
  [Parameter(Mandatory = $true)] [string] $Carpeta,
  [Parameter(Mandatory = $true)] [string] $Nssm,
  [string] $Node = '',
  [string] $Cuenta = '',
  [string] $Servicio = 'Ewinet-MiddlewareA2',
  [switch] $Quitar
)
$ErrorActionPreference = 'Stop'

$yo = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
if (-not $yo.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) { throw 'Ejecute PowerShell como Administrador.' }
if (-not (Test-Path $Nssm)) { throw "No encuentro nssm.exe en $Nssm" }

if ($Quitar) {
  & $Nssm stop $Servicio 2>$null | Out-Null
  & $Nssm remove $Servicio confirm
  Write-Host "Servicio $Servicio eliminado. La carpeta $Carpeta queda intacta."
  return
}

if (-not $Node) {
  $cmd = Get-Command node.exe -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $cmd) { throw 'No encuentro node.exe: indique la ruta con -Node C:\ewinet\node\node.exe' }
  $Node = $cmd.Definition
}
if (-not (Test-Path $Node)) { throw "No encuentro node.exe en $Node" }
$version = (& $Node -v)
if ($version -notmatch '^v12\.') { Write-Warning "Node $($version): el middleware está probado con Node 12.22.12 (el último que soporta Windows Server 2008 R2)." }

$entrada = Join-Path $Carpeta 'dist\index.js'
$archivoEnv = Join-Path $Carpeta '.env'
if (-not (Test-Path $entrada)) { throw "Falta $($entrada): copie el paquete completo (carpeta dist incluida)." }
if (-not (Test-Path $archivoEnv)) { throw "Falta $archivoEnv (copie .env.example como .env y complételo)." }

# Carpeta de datos de a2 (A2_DATOS_DIR del .env): solo se revisa, no se cambia nada en ella.
$lineaDatos = Get-Content $archivoEnv | Where-Object { $_ -match '^\s*A2_DATOS_DIR\s*=' } | Select-Object -First 1
$datos = ''
if ($lineaDatos) { $datos = ($lineaDatos -replace '^\s*A2_DATOS_DIR\s*=\s*', '' -replace '\s+#.*$', '').Trim().Trim('"') }
if (-not $datos) { Write-Warning 'El .env no tiene A2_DATOS_DIR: el servicio no arrancará hasta indicar la carpeta de datos de a2.' }
elseif (-not (Test-Path -LiteralPath (Join-Path $datos 'Scuentasxcobrar.dat'))) { Write-Warning "No encuentro Scuentasxcobrar.dat en $($datos): revise A2_DATOS_DIR." }
if ($datos.StartsWith('\\') -and -not $Cuenta) {
  Write-Warning "Los datos de a2 están en otro servidor ($datos) y LocalService no entra a carpetas de la red. Use -Cuenta con una cuenta que pueda leer ese recurso."
}

foreach ($d in @('logs', 'estado')) {
  $p = Join-Path $Carpeta $d
  if (-not (Test-Path $p)) { New-Item -ItemType Directory -Path $p | Out-Null }
}

& $Nssm install $Servicio $Node $entrada
& $Nssm set $Servicio AppDirectory $Carpeta
& $Nssm set $Servicio DisplayName 'E-Winet - Middleware de a2 (solo lectura)'
& $Nssm set $Servicio Description 'Lee la base de datos de a2Softway (solo lectura) y envia los cambios a la API de E-Winet.'
& $Nssm set $Servicio Start SERVICE_DELAYED_AUTO_START     # arranca después de los servicios de red y de a2Server
& $Nssm set $Servicio AppStdout (Join-Path $Carpeta 'logs\servicio.log')
& $Nssm set $Servicio AppStderr (Join-Path $Carpeta 'logs\servicio-error.log')
& $Nssm set $Servicio AppRotateFiles 1
& $Nssm set $Servicio AppRotateOnline 1
& $Nssm set $Servicio AppRotateBytes 20971520               # rota a los 20 MB
& $Nssm set $Servicio AppExit Default Restart               # si el proceso muere, se levanta
& $Nssm set $Servicio AppRestartDelay 5000
& $Nssm set $Servicio AppThrottle 10000
& $Nssm set $Servicio AppStopMethodConsole 20000            # Ctrl+C: deja terminar el lote en vuelo (hasta 20 s)
& $Nssm set $Servicio AppEnvironmentExtra 'NODE_OPTIONS=--max-old-space-size=1536'

# Cuenta del servicio: nunca administrador ni SYSTEM.
# Para icacls se usan los SID (*S-1-5-19 = LocalService, *S-1-5-32-544 = Administradores): los nombres
# cambian con el idioma de Windows («Administradores» en español).
if ($Cuenta) {
  $segura = Read-Host "Contraseña de $Cuenta" -AsSecureString
  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($segura)
  try {
    & $Nssm set $Servicio ObjectName $Cuenta ([Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr))
  } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
  if ($LASTEXITCODE -ne 0) { throw "NSSM no aceptó la cuenta $Cuenta (revise usuario y contraseña)." }
  $quien = $Cuenta
} else {
  & $Nssm set $Servicio ObjectName 'NT AUTHORITY\LocalService'
  $quien = '*S-1-5-19'
}

function Permiso([string] $ruta, [string[]] $argumentos) {
  & icacls $ruta $argumentos | Out-Null
  if ($LASTEXITCODE -ne 0) { throw "icacls falló sobre $ruta (código $LASTEXITCODE)." }
}
# Permisos: la cuenta modifica solo logs\ y estado\, lee el resto; el .env solo lo leen ella y los administradores.
Permiso $Carpeta @('/grant', "${quien}:(OI)(CI)RX", '/T')
Permiso (Join-Path $Carpeta 'logs') @('/grant', "${quien}:(OI)(CI)M", '/T')
Permiso (Join-Path $Carpeta 'estado') @('/grant', "${quien}:(OI)(CI)M", '/T')
Permiso $archivoEnv @('/inheritance:r', '/grant:r', "${quien}:R", '*S-1-5-32-544:F')

& $Nssm start $Servicio
Start-Sleep -Seconds 5
& $Nssm status $Servicio
Write-Host ''
Write-Host "Listo. Registro: $Carpeta\logs\servicio.log   Resumen del último ciclo: $Carpeta\estado\resumen.json"
