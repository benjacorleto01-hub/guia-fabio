# Servidor local de la Guía Order Flow.
# Sirve esta carpeta en http://guia-fabio.localhost:<puerto>/ para que el navegador
# muestre ese nombre en vez de la ruta de la PC. No necesita instalar nada.
# Solo acepta conexiones desde esta misma PC (127.0.0.1).

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$rootFull = [System.IO.Path]::GetFullPath($root)

$types = @{
  '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'
  '.jpg' = 'image/jpeg'; '.jpeg' = 'image/jpeg'; '.png' = 'image/png'; '.svg' = 'image/svg+xml'
  '.mp4' = 'video/mp4'; '.vtt' = 'text/vtt'; '.json' = 'application/json'; '.ico' = 'image/x-icon'
}

# Modo Wi-Fi: con GUIA_RED=1 también la pueden abrir el celular u otra PC de la misma red.
$red = [bool]$env:GUIA_RED
$bind = if ($red) { [System.Net.IPAddress]::Any } else { [System.Net.IPAddress]::Loopback }

# Buscar un puerto libre empezando por 8765
$listener = $null
foreach ($p in 8765..8790) {
  try {
    $listener = [System.Net.Sockets.TcpListener]::new($bind, $p)
    $listener.Start()
    $port = $p
    break
  } catch { $listener = $null }
}
if (-not $listener) { Write-Host 'No encontré un puerto libre.'; Read-Host 'Enter para salir'; exit 1 }

$url = "http://guia-fabio.localhost:$port/"
Write-Host ''
Write-Host '  Guía Order Flow abierta en:' -ForegroundColor Green
Write-Host "  $url" -ForegroundColor Cyan
Write-Host ''
if ($red) {
  $ips = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' -and $_.PrefixOrigin -ne 'WellKnown' } |
    Sort-Object { if ($_.InterfaceAlias -match 'Wi-?Fi|Wireless|WLAN') { 0 } elseif ($_.InterfaceAlias -match 'Ethernet') { 1 } else { 2 } } |
    Select-Object -ExpandProperty IPAddress
  Write-Host '  EN EL CELULAR (conectado al mismo Wi-Fi) escribe en el navegador:' -ForegroundColor Yellow
  foreach ($ip in $ips) { Write-Host "      http://$($ip):$port/" -ForegroundColor Yellow }
  Write-Host '  (si hay varias, prueba la primera)'
  Write-Host ''
  Write-Host '  Si Windows pregunta por el firewall, marca "Redes privadas" y pulsa Permitir.'
  Write-Host ''
}
Write-Host '  Deja esta ventana abierta mientras usas la guía.'
Write-Host '  Ciérrala para apagarla.'
Write-Host ''
if (-not $env:GUIA_NO_ABRIR) { Start-Process $url }

function Send-Text($stream, [int]$code, [string]$status, [string]$body) {
  $b = [System.Text.Encoding]::UTF8.GetBytes($body)
  $h = "HTTP/1.1 $code $status`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($b.Length)`r`nConnection: close`r`n`r`n"
  $hb = [System.Text.Encoding]::ASCII.GetBytes($h)
  $stream.Write($hb, 0, $hb.Length); $stream.Write($b, 0, $b.Length)
}

while ($true) {
  $client = $listener.AcceptTcpClient()
  try {
    $client.ReceiveTimeout = 5000
    $stream = $client.GetStream()
    # Leer las cabeceras de la petición
    $buf = New-Object byte[] 8192; $req = ''
    while ($req -notmatch "`r`n`r`n") {
      $n = $stream.Read($buf, 0, $buf.Length)
      if ($n -le 0) { break }
      $req += [System.Text.Encoding]::ASCII.GetString($buf, 0, $n)
      if ($req.Length -gt 65536) { break }
    }
    $lines = $req -split "`r`n"
    $first = $lines[0] -split ' '
    if ($first.Count -lt 2 -or ($first[0] -ne 'GET' -and $first[0] -ne 'HEAD')) { Send-Text $stream 405 'Method Not Allowed' 'Método no permitido'; continue }
    $path = [System.Uri]::UnescapeDataString(($first[1] -split '\?')[0])
    if ($path.EndsWith('/')) { $path += 'index.html' }
    $file = [System.IO.Path]::GetFullPath((Join-Path $rootFull ($path.TrimStart('/') -replace '/', '\')))
    if (-not $file.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $file -PathType Leaf)) {
      Send-Text $stream 404 'Not Found' 'No encontrado'; continue
    }
    $ext = [System.IO.Path]::GetExtension($file).ToLower()
    $type = if ($types.ContainsKey($ext)) { $types[$ext] } else { 'application/octet-stream' }
    $fs = [System.IO.File]::OpenRead($file)
    try {
      $size = $fs.Length; $start = 0; $end = $size - 1; $code = 200; $status = 'OK'; $extra = ''
      $range = $lines | Where-Object { $_ -match '^Range:\s*bytes=(\d*)-(\d*)' } | Select-Object -First 1
      if ($range -and $range -match 'bytes=(\d*)-(\d*)') {
        if ($matches[1] -ne '') { $start = [long]$matches[1] }
        if ($matches[2] -ne '') { $end = [Math]::Min([long]$matches[2], $size - 1) }
        elseif ($matches[1] -eq '') { $start = 0 }
        $code = 206; $status = 'Partial Content'; $extra = "Content-Range: bytes $start-$end/$size`r`n"
      }
      $len = $end - $start + 1
      $h = "HTTP/1.1 $code $status`r`nContent-Type: $type`r`nContent-Length: $len`r`nAccept-Ranges: bytes`r`n$($extra)Cache-Control: no-cache`r`nConnection: close`r`n`r`n"
      $hb = [System.Text.Encoding]::ASCII.GetBytes($h)
      $stream.Write($hb, 0, $hb.Length)
      if ($first[0] -eq 'GET') {
        $fs.Position = $start; $left = $len; $chunk = New-Object byte[] 262144
        while ($left -gt 0) {
          $r = $fs.Read($chunk, 0, [int][Math]::Min($chunk.Length, $left))
          if ($r -le 0) { break }
          $stream.Write($chunk, 0, $r); $left -= $r
        }
      }
    } finally { $fs.Dispose() }
  } catch {
    # El navegador cerró la conexión (por ejemplo, al adelantar un video): se ignora.
  } finally {
    $client.Close()
  }
}
