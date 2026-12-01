param([string]$Root = (Join-Path $PSScriptRoot '..\next-mission'), [int]$Port = 8765, [switch]$Plain)
# Preview Next Mission on this computer: run this script, then open http://localhost:8765/
# By default it wraps index.html in the same page skeleton the claude.ai artifact viewer adds.
# Use -Plain -Root .\docs to preview the built GitHub Pages site exactly as published. Press Ctrl+C to stop.
$rootFull = [IO.Path]::GetFullPath($Root)
$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Serving $rootFull on http://localhost:$Port/"
$types = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.json' = 'application/json'; '.svg' = 'image/svg+xml' }
$head = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><style>:root{color-scheme:light;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'
while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  try {
    $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
    if ($path -eq '') { $path = 'index.html' }
    $full = [IO.Path]::GetFullPath((Join-Path $rootFull $path))
    if (-not $full.StartsWith($rootFull) -or -not (Test-Path -LiteralPath $full -PathType Leaf)) {
      $ctx.Response.StatusCode = 404
    } else {
      $ext = [IO.Path]::GetExtension($full).ToLower()
      $bytes = [IO.File]::ReadAllBytes($full)
      if ($path -eq 'index.html' -and -not $Plain) {
        $text = [Text.Encoding]::UTF8.GetString($bytes)
        $bytes = [Text.Encoding]::UTF8.GetBytes($head + $text + '</body></html>')
      }
      $ct = $types[$ext]; if (-not $ct) { $ct = 'application/octet-stream' }
      $ctx.Response.ContentType = $ct
      $ctx.Response.Headers.Add('Cache-Control', 'no-store')
      $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    }
  } catch { $ctx.Response.StatusCode = 500 }
  $ctx.Response.Close()
}
