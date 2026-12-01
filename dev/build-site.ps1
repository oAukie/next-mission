param(
  [string]$Src = (Join-Path $PSScriptRoot '..\next-mission'),
  [string]$Out = (Join-Path $PSScriptRoot '..\docs')
)
# Builds the public GitHub Pages site from next-mission/ into docs/.
# next-mission/index.html is written for the claude.ai viewer (no <html>/<head>/<body> tags),
# so this wraps it in a full page and tells search engines not to list the site.
$ErrorActionPreference = 'Stop'
$src = [IO.Path]::GetFullPath($Src)
$out = [IO.Path]::GetFullPath($Out)
if (Test-Path -LiteralPath $out) { Remove-Item -Recurse -Force -LiteralPath $out }
New-Item -ItemType Directory -Force -Path $out | Out-Null
Copy-Item -Recurse -Path (Join-Path $src '*') -Destination $out

$utf8 = New-Object Text.UTF8Encoding($false)
$page = [IO.File]::ReadAllText((Join-Path $src 'index.html'), $utf8)
$end = $page.IndexOf('</style>')
if ($end -lt 0) { throw 'index.html has no </style> tag; cannot split head and body.' }
$end += '</style>'.Length
$headPart = $page.Substring(0, $end)
$bodyPart = $page.Substring($end)

$top = @'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<style>:root{padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>
'@
$html = $top + "`n" + $headPart + "`n</head>`n<body>" + $bodyPart + "`n</body>`n</html>`n"
[IO.File]::WriteAllText((Join-Path $out 'index.html'), $html, $utf8)
# Serve files as-is (no Jekyll processing on GitHub Pages).
[IO.File]::WriteAllText((Join-Path $out '.nojekyll'), '', $utf8)
$count = (Get-ChildItem -Recurse -File -Force -LiteralPath $out | Measure-Object).Count
"Built $count files into $out"
