<#
  Lector ODBC de SOLO LECTURA para el middleware de a2.

  Ejecuta UNA consulta SELECT contra un origen ODBC y escribe el resultado como un arreglo JSON por la
  salida estándar (UTF-8). No escribe nada en la base de datos.

  Por qué existe: el driver ODBC de DBISAM es de 32 bits y no se puede cargar desde un Node.js de 64 bits.
  PowerShell de 32 bits (C:\Windows\SysWOW64\WindowsPowerShell\v1.0\powershell.exe) sí puede, y usa
  System.Data.Odbc, que ya viene con Windows: no hay módulos nativos que compilar.
  Compatible con PowerShell 2.0 (el de Windows Server 2008 R2).

  La cadena de conexión llega por la variable de entorno A2_ODBC_CONEXION (no por la línea de comandos,
  para que no se vea en la lista de procesos). La consulta llega en un archivo UTF-8.

  Tipos: fechas → "AAAA-MM-DD" (o "AAAA-MM-DDTHH:mm:ss.fff" si traen hora, sin zona: hora de Caracas);
  decimales y enteros → texto exacto; booleanos → true/false; binarios → null; nombres de columna en minúsculas.
#>
param(
  [Parameter(Mandatory = $true)] [string] $ArchivoSql,
  [int] $TimeoutSeg = 300
)
$ErrorActionPreference = 'Stop'

try {
  $cadena = $env:A2_ODBC_CONEXION
  if (-not $cadena -or $cadena.Trim() -eq '') { throw 'Falta la variable de entorno A2_ODBC_CONEXION' }
  $sql = [System.IO.File]::ReadAllText($ArchivoSql, [System.Text.Encoding]::UTF8)

  $inv = [System.Globalization.CultureInfo]::InvariantCulture
  $utf8 = New-Object System.Text.UTF8Encoding($false)
  $salida = New-Object System.IO.StreamWriter([Console]::OpenStandardOutput(), $utf8, 65536)

  function Escapar([string] $s) {
    $sb = New-Object System.Text.StringBuilder
    [void]$sb.Append('"')
    foreach ($c in $s.ToCharArray()) {
      switch ($c) {
        '"'  { [void]$sb.Append('\"') }
        '\'  { [void]$sb.Append('\\') }
        "`n" { [void]$sb.Append('\n') }
        "`r" { [void]$sb.Append('\r') }
        "`t" { [void]$sb.Append('\t') }
        default {
          if ([int]$c -lt 32) { [void]$sb.Append(('\u{0:x4}' -f [int]$c)) } else { [void]$sb.Append($c) }
        }
      }
    }
    [void]$sb.Append('"')
    return $sb.ToString()
  }

  function ValorJson($v) {
    if ($null -eq $v -or $v -is [System.DBNull]) { return 'null' }
    if ($v -is [string])   { return Escapar $v }
    if ($v -is [DateTime]) {
      if ($v.TimeOfDay.Ticks -eq 0) { return '"' + $v.ToString('yyyy-MM-dd', $inv) + '"' }
      return '"' + $v.ToString('yyyy-MM-ddTHH:mm:ss.fff', $inv) + '"'
    }
    if ($v -is [bool])     { if ($v) { return 'true' } else { return 'false' } }
    if ($v -is [byte[]])   { return 'null' }
    if ($v -is [decimal] -or $v -is [double] -or $v -is [single]) { return '"' + ([System.Convert]::ToString($v, $inv)) + '"' }
    if ($v -is [IFormattable]) { return '"' + $v.ToString($null, $inv) + '"' }
    return Escapar ([string]$v)
  }

  $con = New-Object System.Data.Odbc.OdbcConnection($cadena)
  $con.Open()
  try {
    $cmd = $con.CreateCommand()
    $cmd.CommandText = $sql
    $cmd.CommandTimeout = $TimeoutSeg
    $rd = $cmd.ExecuteReader()
    try {
      $n = $rd.FieldCount
      # Siempre un arreglo (con una sola columna, PowerShell devolvería un texto y [0] sería su primera letra).
      $nombres = New-Object 'string[]' $n
      for ($i = 0; $i -lt $n; $i++) { $nombres[$i] = Escapar ($rd.GetName($i).ToLowerInvariant()) }
      $salida.Write('[')
      $primera = $true
      while ($rd.Read()) {
        if (-not $primera) { $salida.Write(',') }
        $primera = $false
        $salida.Write('{')
        for ($i = 0; $i -lt $n; $i++) {
          if ($i -gt 0) { $salida.Write(',') }
          $salida.Write($nombres[$i]); $salida.Write(':'); $salida.Write((ValorJson $rd.GetValue($i)))
        }
        $salida.Write('}')
      }
      $salida.Write(']')
    } finally { $rd.Dispose() }
  } finally { $con.Dispose() }
  $salida.Flush()
  exit 0
} catch {
  [Console]::Error.WriteLine($_.Exception.Message)
  exit 1
}
