# Installe les dependances et extrait Electron (Windows)
$ErrorActionPreference = "Stop"

$nodeDir = "C:\Program Files\nodejs"
if (Test-Path "$nodeDir\node.exe") {
    $env:Path = "$nodeDir;$env:Path"
}

Set-Location $PSScriptRoot

Write-Host "Node:" -NoNewline
node --version
Write-Host "npm:" -NoNewline
npm --version

npm install

$dist = Join-Path $PSScriptRoot "node_modules\electron\dist"
$exe = Join-Path $dist "electron.exe"

if (-not (Test-Path $exe)) {
    Write-Host "Extraction Electron..."
    $cache = Join-Path $env:LOCALAPPDATA "electron\Cache"
    $zip = Get-ChildItem -Path $cache -Recurse -Filter "electron-v*-win32-x64.zip" |
        Sort-Object LastWriteTime -Descending |
        Select-Object -First 1

    if ($zip) {
        New-Item -ItemType Directory -Path $dist -Force | Out-Null
        Expand-Archive -Path $zip.FullName -DestinationPath $dist -Force
        Set-Content -Path (Join-Path $PSScriptRoot "node_modules\electron\path.txt") -Value "electron.exe" -NoNewline
        Write-Host "Electron extrait."
    } else {
        Write-Warning "Archive Electron introuvable. Relancez npm install."
    }
}

Write-Host ""
Write-Host "Installation terminee. Lancez: npm start"
Write-Host "Ou double-cliquez sur start.bat"
