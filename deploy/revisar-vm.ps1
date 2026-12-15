<#
  Revisión de la VM ANTES de instalar el middleware de a2. Solo LEE: no cambia nada, no abre las tablas con
  el motor de a2 (no toma bloqueos) y no ejecuta ningún programa de a2. Compatible con PowerShell 2.0 (Windows Server 2008 R2).

  Responde:
    1. Sistema: versión de Windows, PowerShell, .NET, memoria y Node.js.
    2. Dónde están los datos de a2: busca Scuentasxcobrar.dat en todos los discos, las rutas que tiene
       registradas sempresas.dat y las carpetas compartidas (el «S:» de las PCs de la oficina).
    3. Cómo trabaja a2: si a2Server.exe está corriendo y tiene clientes o si las PCs abren las tablas directo
       por la carpeta compartida. Eso dice qué carpeta va en A2_DATOS_DIR.
    4. Si el middleware puede leer las tablas de a2: lee la CABECERA de cada tabla que usa (firma de
       DBISAM 4, registros y tamaño), igual que el servicio, sin driver y sin tomar bloqueos.
    5. Si la VM llega a la API de E-Winet por HTTPS (solo abre y cierra una conexión TCP al 443).
    6. Si los puertos de a2Server (12005/12006) están abiertos en el firewall a cualquier origen.

  Uso (PowerShell como Administrador, para ver las carpetas compartidas y las conexiones):
    powershell -NoProfile -ExecutionPolicy Bypass -File .\deploy\revisar-vm.ps1
    powershell -NoProfile -ExecutionPolicy Bypass -File .\deploy\revisar-vm.ps1 -Salida C:\ewinet\revision-vm.txt
    Si los datos están en otro servidor, indique la carpeta:  -Datos \\servidor\a2\Empre001\Data
  El resultado no contiene datos de clientes: solo rutas, versiones, puertos y cantidades.
#>
param(
  [string] $Salida = '',
  [string] $Node = '',
  [string] $Datos = '',
  [string] $Api = 'apicobranza.ewinet.com'
)
$ErrorActionPreference = 'Continue'
$lineas = New-Object System.Collections.ArrayList

function Escribir([string] $texto) { [void]$lineas.Add($texto); Write-Host $texto }
function Titulo([string] $texto) { Escribir ''; Escribir "== $texto" }
function Bien([string] $texto) { Escribir "  [OK] $texto" }
function Ojo([string] $texto) { Escribir "  [!!] $texto" }
function Dato([string] $texto) { Escribir "  [--] $texto" }

# ------------------------------------------------------------------ 1. Sistema
Titulo '1. Sistema'
$so = Get-WmiObject Win32_OperatingSystem
Dato "Windows: $($so.Caption) $($so.CSDVersion) (versión $($so.Version), $($so.OSArchitecture))"
Dato "PowerShell: $($PSVersionTable.PSVersion)"
$net = @()
foreach ($k in @('v2.0.50727', 'v3.5', 'v4\Full')) {
  $r = Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\NET Framework Setup\NDP\$k" -ErrorAction SilentlyContinue
  if ($r -and $r.Install -eq 1) { $net += $k.Replace('\Full', '') }
}
Dato ".NET Framework: $($net -join ', ')"
Dato ("Memoria: {0:N1} GB en total, {1:N1} GB libres" -f ($so.TotalVisibleMemorySize / 1MB), ($so.FreePhysicalMemory / 1MB))
foreach ($d in (Get-WmiObject Win32_LogicalDisk -Filter 'DriveType=3')) {
  Dato ("Disco {0} {1:N1} GB libres de {2:N1} GB" -f $d.DeviceID, ($d.FreeSpace / 1GB), ($d.Size / 1GB))
}
if ($so.Version -notlike '6.1*') { Ojo 'No es Windows Server 2008 R2 (6.1): revise la versión de Node que corresponde.' }

if (-not $Node) {
  $c = Get-Command node.exe -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($c) { $Node = $c.Definition }
}
if ($Node -and (Test-Path $Node)) {
  $v = & $Node -v
  if ($v -match '^v12\.') { Bien "Node.js $v ($Node)" } else { Ojo "Node.js $v ($Node): se espera la 12.22.12" }
} else {
  Dato 'Node.js no está instalado o no está en el PATH (se instala con el zip node-v12.22.12-win-x64).'
}

# ------------------------------------------------------------------ 2. Datos de a2
Titulo '2. Datos de a2'
$carpetasDatos = @()
$discos = Get-WmiObject Win32_LogicalDisk -Filter 'DriveType=3' | ForEach-Object { $_.DeviceID }
foreach ($u in $discos) {
  $encontrados = cmd /c "dir /s /b /a-d `"$u\Scuentasxcobrar.dat`" 2>nul"
  foreach ($f in @($encontrados)) {
    if (-not $f) { continue }
    $info = Get-Item -LiteralPath $f -ErrorAction SilentlyContinue
    if (-not $info) { continue }
    $dir = $info.DirectoryName
    $carpetasDatos += $dir
    $lck = @()
    if (Test-Path (Join-Path $dir 'dbisam.lck')) { $lck += 'dbisam.lck' }
    if (Test-Path (Join-Path $dir 'a2Server.lck')) { $lck += 'a2Server.lck' }
    Bien ("Datos de a2: {0}  (Scuentasxcobrar.dat {1:N0} MB, modificado {2:yyyy-MM-dd HH:mm}; bloqueos: {3})" -f $dir, ($info.Length / 1MB), $info.LastWriteTime, ($(if ($lck.Count) { $lck -join ', ' } else { 'ninguno' })))
  }
}
if (-not $carpetasDatos.Count) { Ojo 'No hay Scuentasxcobrar.dat en los discos de esta VM: los datos están en otro servidor (vea las rutas de sempresas.dat).' }

foreach ($u in $discos) {
  $empresas = cmd /c "dir /s /b /a-d `"$u\sempresas.dat`" 2>nul"
  foreach ($f in @($empresas)) {
    if (-not $f) { continue }
    Dato "Registro de empresas de a2: $f"
    $texto = ''
    try {
      # Lectura cruda del archivo, compartida: no interfiere con a2 aunque lo tenga abierto.
      $fs = New-Object System.IO.FileStream($f, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::ReadWrite)
      try { $bytes = New-Object byte[] $fs.Length; [void]$fs.Read($bytes, 0, $bytes.Length) } finally { $fs.Close() }
      $texto = [System.Text.Encoding]::GetEncoding(1252).GetString($bytes)
    } catch { Ojo "  no se pudo leer: $($_.Exception.Message)" }
    $rutas = @{}
    foreach ($m in [regex]::Matches($texto, '(\\\\[A-Za-z0-9_.\-]+\\[^\x00-\x1f"<>|*?]{1,200}|[A-Za-z]:\\[^\x00-\x1f"<>|*?]{1,200})')) {
      $r = $m.Value.Trim()
      if ($r -match '(?i)\\data\\?$') { $rutas[$r] = $true }
    }
    foreach ($r in $rutas.Keys) { Dato "  carpeta de datos registrada: $r" }
  }
  $ini = cmd /c "dir /s /b /a-d `"$u\a2Server.ini`" 2>nul"
  foreach ($f in @($ini)) {
    if (-not $f) { continue }
    $puertos = Get-Content $f | Where-Object { $_ -match '^\s*(Server Name|Server Port|Administration Port)\s*=' }
    Dato "a2Server instalado: $f ($(($puertos | ForEach-Object { $_.Trim() }) -join '; '))"
  }
}

$recursos = Get-WmiObject Win32_Share -ErrorAction SilentlyContinue | Where-Object { $_.Type -eq 0 }
if ($recursos) {
  foreach ($s in $recursos) { Dato "Carpeta compartida: \\$env:COMPUTERNAME\$($s.Name) -> $($s.Path)" }
} else { Dato 'No se pudieron leer las carpetas compartidas (ejecute como Administrador) o no hay ninguna.' }

# ------------------------------------------------------------------ 3. Cómo trabaja a2
Titulo '3. Modo de trabajo de a2'
$proc = Get-Process a2Server -ErrorAction SilentlyContinue
$netstat = netstat -ano
$escucha = @($netstat | Where-Object { $_ -match 'LISTENING' -and $_ -match ':1200[56]\s' })
$clientes = @($netstat | Where-Object { $_ -match 'ESTABLISHED' -and $_ -match '^\s*TCP\s+\S+:12005\s' })
if ($proc) { Bien "a2Server.exe está corriendo (PID $(@($proc)[0].Id))" } else { Dato 'a2Server.exe no está corriendo en esta VM.' }
if ($escucha.Count) { Dato "Puertos de a2Server escuchando: $((($escucha | ForEach-Object { ($_ -split '\s+')[2] }) | Sort-Object -Unique) -join ', ')" }
Dato "Conexiones de clientes a a2Server (12005): $($clientes.Count)"
$sesiones = @(Get-WmiObject Win32_ServerConnection -ErrorAction SilentlyContinue)
Dato "Sesiones de red abiertas en las carpetas compartidas: $($sesiones.Count)$(if ($sesiones.Count) { ' (' + ((($sesiones | ForEach-Object { $_.ShareName }) | Sort-Object -Unique) -join ', ') + ')' })"
if ($proc -and $clientes.Count) {
  Bien 'a2 trabaja por a2Server: A2_DATOS_DIR = la carpeta de la base de datos de a2Server en esta VM (la de arriba).'
} elseif ($proc) {
  Ojo 'a2Server está corriendo pero sin clientes en este momento: repita la revisión en horario de oficina.'
} elseif ($carpetasDatos.Count) {
  Bien 'a2 abre las tablas directo: A2_DATOS_DIR = la carpeta de datos de arriba.'
} else {
  Ojo 'No hay datos de a2 en esta VM: A2_DATOS_DIR será la ruta \\servidor\recurso\...\Data y el servicio necesitará una cuenta con lectura en ese recurso (-Cuenta en instalar-servicio.ps1).'
}

# ------------------------------------------------------------------ 4. Lectura de las tablas
Titulo '4. Lectura de las tablas de a2 (sin driver, solo la cabecera)'
if ($Datos) { $carpetasDatos += $Datos }
$firma = '8abe8e592364cb403d71d2e3bc64d001'
$tablas = @('Szonas', 'Sclientes', 'Scuentasxcobrar', 'SOperacionInv', 'SDetalleVenta', 'Sinventario', 'Smoneda')
foreach ($dir in ($carpetasDatos | Sort-Object -Unique)) {
  Dato "Carpeta: $dir"
  foreach ($t in $tablas) {
    $f = Join-Path $dir "$t.dat"
    if (-not (Test-Path -LiteralPath $f)) { Ojo "  ${t}: no existe $t.dat"; continue }
    try {
      # Misma forma de abrir que el servicio: solo lectura y compartido (a2 sigue leyendo y escribiendo).
      $fs = New-Object System.IO.FileStream($f, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]'ReadWrite, Delete')
      try { $cab = New-Object byte[] 512; $n = $fs.Read($cab, 0, 512); $largo = $fs.Length } finally { $fs.Close() }
      $leida = (($cab[9..24] | ForEach-Object { $_.ToString('x2') }) -join '')
      if ($n -lt 512 -or $leida -ne $firma) { Ojo "  ${t}: no es una tabla DBISAM 4 sin cifrar (firma $leida). El lector del middleware no la entiende."; continue }
      Bien ("  {0}: {1:N0} registros, {2:N1} MB" -f $t, [BitConverter]::ToUInt32($cab, 0x29), ($largo / 1MB))
    } catch { Ojo "  ${t}: no se pudo abrir ($($_.Exception.Message))" }
  }
  if (-not (Test-Path -LiteralPath (Join-Path $dir 'Sclientes.blb'))) { Ojo '  Falta Sclientes.blb (las direcciones de los clientes).' }
}
if (-not $carpetasDatos.Count) { Ojo 'No hay carpeta que revisar: indique la de los datos con -Datos <carpeta>.' }
Dato 'El servicio necesita permiso de LECTURA en esa carpeta para su cuenta (vea documentacion\03, paso 5).'

# ------------------------------------------------------------------ 5. Salida a la API
Titulo "5. Salida a la API ($Api, 443)"
try {
  [void][System.Net.Dns]::GetHostAddresses($Api)
  Bien "DNS resuelve $Api"
  $tcp = New-Object System.Net.Sockets.TcpClient
  $intento = $tcp.BeginConnect($Api, 443, $null, $null)
  if ($intento.AsyncWaitHandle.WaitOne(10000, $false) -and $tcp.Connected) { Bien 'La VM llega al puerto 443 de la API (conexión TCP abierta y cerrada, sin enviar datos).' } else { Ojo 'No hay salida al 443 de la API: revise el firewall o el proxy de la red.' }
  $tcp.Close()
} catch { Ojo "No se pudo resolver o conectar con $($Api): $($_.Exception.Message)" }

# ------------------------------------------------------------------ 6. Firewall
Titulo '6. Firewall de Windows (entrada)'
Dato 'El middleware no abre puertos: solo sale a la API por HTTPS. No hace falta ninguna regla de entrada para él.'
try {
  $fw = New-Object -ComObject HNetCfg.FwPolicy2
  $abiertas = @($fw.Rules | Where-Object { $_.Enabled -and $_.Direction -eq 1 -and $_.Action -eq 1 -and (($_.LocalPorts -match '1200[56]') -or ($_.ApplicationName -like '*a2Server*')) })
  foreach ($r in $abiertas) {
    $origen = $r.RemoteAddresses
    $msg = "Regla de entrada '$($r.Name)': puertos $($r.LocalPorts), origen $origen"
    if ($origen -eq '*') { Ojo "$msg. a2Server queda abierto a cualquier origen: limítelo a la red de la oficina." } else { Dato $msg }
  }
  if (-not $abiertas.Count) { Dato 'No hay reglas de entrada para a2Server (12005/12006).' }
} catch { Dato "No se pudo leer el firewall: $($_.Exception.Message)" }

if ($Salida) {
  [System.IO.File]::WriteAllLines($Salida, [string[]]$lineas.ToArray(), (New-Object System.Text.UTF8Encoding($true)))
  Write-Host ''
  Write-Host "Resultado guardado en $Salida"
}
