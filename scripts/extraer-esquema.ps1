<#
  Extrae el ESQUEMA (solo la estructura, SIN DATOS) de la base de datos de a2 a un archivo de texto.

  Qué hace: abre el origen ODBC, pide al driver el catálogo (tablas, columnas, tipos, índices) y lo escribe
  en un archivo Markdown. NO ejecuta ningún SELECT sobre las tablas, no lee filas, no escribe en la base.
  Opcional: -ConConteos agrega cuántas filas tiene cada tabla (un COUNT(*) por tabla; en DBISAM toma
  candados de lectura breves, por eso NO viene activado).

  Ejecútelo con el PowerShell de 32 BITS (el driver ODBC de DBISAM es de 32 bits). Compatible con PowerShell 2.0:
    C:\Windows\SysWOW64\WindowsPowerShell\v1.0\powershell.exe -NoProfile -ExecutionPolicy Bypass `
      -File .\scripts\extraer-esquema.ps1 -Conexion "DSN=a2lectura" -Salida C:\ewinet\esquema-a2.md

  El archivo resultante se puede compartir: contiene nombres de tablas y columnas, no información de clientes.
#>
param(
  [Parameter(Mandatory = $true)] [string] $Conexion,
  [string] $Salida = (Join-Path (Get-Location) 'esquema-a2.md'),
  [switch] $ConConteos
)
$ErrorActionPreference = 'Stop'
if ([IntPtr]::Size -ne 4) { Write-Warning 'Este PowerShell es de 64 bits: el driver de DBISAM (32 bits) no aparecerá. Use SysWOW64\WindowsPowerShell\v1.0\powershell.exe' }

function Valor($fila, [string[]] $nombres) {
  foreach ($n in $nombres) {
    if ($fila.Table.Columns.Contains($n) -and $fila[$n] -isnot [System.DBNull]) { return [string]$fila[$n] }
  }
  return ''
}

$con = New-Object System.Data.Odbc.OdbcConnection($Conexion)
$con.Open()
try {
  $sb = New-Object System.Text.StringBuilder
  [void]$sb.AppendLine('# Esquema de la base de datos de a2 (solo estructura, sin datos)')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine("- Generado: $((Get-Date).ToString('yyyy-MM-dd HH:mm'))")
  [void]$sb.AppendLine("- Driver: $($con.Driver) · Servidor/versión: $($con.ServerVersion)")
  [void]$sb.AppendLine('')

  $tablas = $con.GetSchema('Tables') | Where-Object { @('TABLE', 'BASE TABLE', 'VIEW', '') -contains (Valor $_ @('TABLE_TYPE')) }
  $columnas = $con.GetSchema('Columns')
  $indices = $null
  try { $indices = $con.GetSchema('Indexes') } catch { $indices = $null }

  [void]$sb.AppendLine("## Tablas ($(@($tablas).Count))")
  [void]$sb.AppendLine('')
  foreach ($t in ($tablas | Sort-Object { Valor $_ @('TABLE_NAME') })) {
    $nombre = Valor $t @('TABLE_NAME')
    [void]$sb.AppendLine("### $nombre")
    if ($ConConteos) {
      try {
        $cmd = $con.CreateCommand(); $cmd.CommandText = "SELECT COUNT(*) FROM `"$nombre`""
        [void]$sb.AppendLine("Filas: $($cmd.ExecuteScalar())"); [void]$sb.AppendLine('')
      } catch { [void]$sb.AppendLine("Filas: (no se pudo contar: $($_.Exception.Message))"); [void]$sb.AppendLine('') }
    }
    [void]$sb.AppendLine('| # | Columna | Tipo | Tamaño | Admite nulo |')
    [void]$sb.AppendLine('|---|---|---|---|---|')
    $i = 0
    $cols = $columnas | Where-Object { (Valor $_ @('TABLE_NAME')) -eq $nombre } | Sort-Object { [int](Valor $_ @('ORDINAL_POSITION')) }
    foreach ($c in $cols) {
      $i++
      $tipo = Valor $c @('TYPE_NAME')
      $tam = Valor $c @('COLUMN_SIZE')
      $nulo = Valor $c @('IS_NULLABLE', 'NULLABLE')
      [void]$sb.AppendLine("| $i | $(Valor $c @('COLUMN_NAME')) | $tipo | $tam | $nulo |")
    }
    if ($indices) {
      $ix = $indices | Where-Object { (Valor $_ @('TABLE_NAME')) -eq $nombre }
      if ($ix) {
        [void]$sb.AppendLine('')
        [void]$sb.AppendLine('Índices:')
        foreach ($g in ($ix | Group-Object { Valor $_ @('INDEX_NAME') })) {
          $campos = ($g.Group | Sort-Object { [int](Valor $_ @('ORDINAL_POSITION')) } | ForEach-Object { Valor $_ @('COLUMN_NAME') }) -join ', '
          $unico = if (@('False', '0') -contains (Valor $g.Group[0] @('NON_UNIQUE'))) { ' (único)' } else { '' }
          [void]$sb.AppendLine("- $($g.Name): $campos$unico")
        }
      }
    }
    [void]$sb.AppendLine('')
  }
  [IO.File]::WriteAllText($Salida, $sb.ToString(), (New-Object System.Text.UTF8Encoding($false)))
  Write-Host "Listo: $Salida ($(@($tablas).Count) tablas). Contiene solo nombres y tipos, ningún dato."
} finally { $con.Dispose() }
