# Petit serveur local, le temps de développer.
# Lancer :  powershell -ExecutionPolicy Bypass -File serveur.ps1
# Puis ouvrir http://localhost:8081 dans le navigateur. Ctrl+C pour arrêter.
#
# Ouvrir index.html directement depuis le disque ne marche pas : les modules ES
# et le service worker sont bloqués en file://.

$port = 8081
$racine = $PSScriptRoot

$types = @{
  '.html' = 'text/html; charset=utf-8'
  '.js'   = 'text/javascript; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.svg'  = 'image/svg+xml'
  '.webmanifest' = 'application/manifest+json; charset=utf-8'
  '.png'  = 'image/png'
  '.ico'  = 'image/x-icon'
}

$ecouteur = New-Object System.Net.HttpListener
$ecouteur.Prefixes.Add("http://localhost:$port/")
try {
  $ecouteur.Start()
} catch {
  Write-Host "Impossible d'ouvrir le port $port. Il est peut-etre deja utilise." -ForegroundColor Red
  exit 1
}

Write-Host ""
Write-Host "  Backyard tourne sur http://localhost:$port" -ForegroundColor Green
Write-Host "  Ctrl+C pour arreter."
Write-Host ""

while ($ecouteur.IsListening) {
  try {
    $contexte = $ecouteur.GetContext()
  } catch {
    break
  }

  $chemin = [System.Uri]::UnescapeDataString($contexte.Request.Url.AbsolutePath).TrimStart('/')
  if ([string]::IsNullOrWhiteSpace($chemin)) { $chemin = 'index.html' }

  $fichier = Join-Path $racine $chemin
  $complet = [System.IO.Path]::GetFullPath($fichier)

  # On ne sert rien en dehors du dossier.
  if (-not $complet.StartsWith([System.IO.Path]::GetFullPath($racine))) {
    $contexte.Response.StatusCode = 403
    $contexte.Response.Close()
    continue
  }

  if (Test-Path $complet -PathType Leaf) {
    $extension = [System.IO.Path]::GetExtension($complet).ToLower()
    $type = $types[$extension]
    if (-not $type) { $type = 'application/octet-stream' }

    $octets = [System.IO.File]::ReadAllBytes($complet)
    $contexte.Response.ContentType = $type
    $contexte.Response.Headers.Add('Cache-Control', 'no-store')
    $contexte.Response.ContentLength64 = $octets.Length
    $contexte.Response.OutputStream.Write($octets, 0, $octets.Length)
  } else {
    $contexte.Response.StatusCode = 404
    $message = [System.Text.Encoding]::UTF8.GetBytes("404 : $chemin")
    $contexte.Response.OutputStream.Write($message, 0, $message.Length)
  }

  $contexte.Response.Close()
}

$ecouteur.Stop()
