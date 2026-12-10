# md2pdf.ps1 - convert Markdown files to PDF (landscape A4, wide tables wrap).
#   md2pdf                          pick .md files from the current folder, then asked for output folder
#   md2pdf a.md b.md                convert these, asked for output folder
#   md2pdf a.md -Out <folder>       no questions
#   -Force                          redo PDFs that are already newer than their .md
#   -Landscape / -Portrait          force orientation (default: landscape only if a table has 6+ columns)
param(
  [Parameter(ValueFromRemainingArguments = $true)][string[]]$Files,
  [string]$Out,
  [switch]$Force,
  [switch]$Landscape,
  [switch]$Portrait
)
$ErrorActionPreference = 'Stop'
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$cfgDir = Join-Path $env:APPDATA 'md2pdf'
$cfg = Join-Path $cfgDir 'last_out'

if (-not $Files -or $Files.Count -eq 0) {
  $found = @(Get-ChildItem -File -Filter *.md | Sort-Object Name)
  if ($found.Count -eq 0) { Write-Host "No .md files in $(Get-Location)"; exit 1 }
  for ($i = 0; $i -lt $found.Count; $i++) { '{0,3}) {1}' -f ($i + 1), $found[$i].Name }
  $pick = Read-Host "Pick numbers (e.g. 1 3) or 'all'"
  if ($pick -eq 'all') { $Files = $found.FullName }
  else {
    $Files = foreach ($n in ($pick -split '\s+' | Where-Object { $_ })) {
      if ($n -notmatch '^\d+$' -or [int]$n -lt 1 -or [int]$n -gt $found.Count) { Write-Host "Bad choice: $n"; exit 1 }
      $found[[int]$n - 1].FullName
    }
  }
  if (-not $Files) { Write-Host 'Nothing picked.'; exit 1 }
}

if (-not $Out) {
  $last = if (Test-Path $cfg) { (Get-Content $cfg -Raw).Trim() } else { '' }
  $hint = if ($last) { "paste a path, b = browse, Enter = same" } else { "paste a path, b = browse" }
  $prompt = if ($last) { "Output folder [$last] ($hint)" } else { "Output folder ($hint)" }
  $Out = (Read-Host $prompt).Trim().Trim('"')
  if ($Out -eq 'b') {
    Add-Type -AssemblyName System.Windows.Forms
    $dlg = New-Object System.Windows.Forms.FolderBrowserDialog
    $dlg.Description = 'Choose the output folder (This PC > G: > My Drive ...)'
    if ($last -and (Test-Path -LiteralPath $last)) { $dlg.SelectedPath = $last }
    $owner = New-Object System.Windows.Forms.Form -Property @{ TopMost = $true }
    $Out = if ($dlg.ShowDialog($owner) -eq 'OK') { $dlg.SelectedPath } else { '' }
    if (-not $Out) { Write-Host 'Cancelled.'; exit 1 }
  }
  if (-not $Out) { $Out = $last }
  if (-not $Out) { Write-Host 'No output folder.'; exit 1 }
}
$Out = $Out.Trim('"')

New-Item -ItemType Directory -Force -Path $cfgDir | Out-Null
Set-Content -Path $cfg -Value $Out -Encoding utf8

$nodeArgs = @((Join-Path $dir 'md2pdf.mjs'))
if ($Force) { $nodeArgs += '--force' }
if ($Landscape) { $nodeArgs += '--landscape' }
if ($Portrait) { $nodeArgs += '--portrait' }
$nodeArgs += @('--out', $Out) + $Files
& node @nodeArgs
exit $LASTEXITCODE
