# Instala tudo o que o Prisma usa no Windows 10/11. Pode rodar de novo: só instala o que falta.
# uso (PowerShell, dentro da pasta Prisma Studio):
#   powershell -ExecutionPolicy Bypass -File .claude\ferramentas\instalar\instalar-windows.ps1
# só a voz clonada (aula de voz / primeiro /voz):
#   powershell -ExecutionPolicy Bypass -File .claude\ferramentas\instalar\instalar-windows.ps1 -Voz
param([switch]$Voz)
$ErrorActionPreference = "Continue"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Set-Location (Join-Path $PSScriptRoot "..\..\..")       # raiz da pasta Prisma Studio
$Falhas = 0
function Ok($t)    { Write-Host "  ✓ $t" }
function Passo($t) { Write-Host "`n▸ $t" }
function Falha($t) { Write-Host "  ✗ $t"; $script:Falhas++ }
function Recarregar-Path {
  $env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User") + ";$env:USERPROFILE\.local\bin"
}
function Tem($cmd) { return [bool](Get-Command $cmd -ErrorAction SilentlyContinue) }

function Instalar-Voz {
  $vs = Join-Path $env:LOCALAPPDATA "Programs\VoiceStudio"
  if (Test-Path $vs) { Ok "VoiceStudio" } else {
    try { Invoke-RestMethod https://voicestudio.sh/install.ps1 | Invoke-Expression; Ok "VoiceStudio instalado (abra o app uma vez para ele terminar a configuração)" }
    catch { Falha "VoiceStudio" }
  }
}
if ($Voz) {
  Passo "VoiceStudio (sua voz clonada)"
  Instalar-Voz
  uv run --project .claude/ferramentas python .claude/ferramentas/instalar/verificar.py --voz
  exit $Falhas
}

Passo "winget (instalador do Windows)"
if (-not (Tem "winget")) { Write-Host "  Instale o 'Instalador de Aplicativo' pela Microsoft Store e rode de novo."; exit 1 }
Ok "winget"

Passo "Node.js, ffmpeg e uv"
$pacotes = @{ "node" = "OpenJS.NodeJS.LTS"; "ffmpeg" = "Gyan.FFmpeg"; "uv" = "astral-sh.uv" }
foreach ($cmd in $pacotes.Keys) {
  if (Tem $cmd) { Ok $cmd; continue }
  winget install --id $pacotes[$cmd] -e --accept-source-agreements --accept-package-agreements --silent | Out-Null
  Recarregar-Path
  if (Tem $cmd) { Ok "$cmd instalado" } else { Falha "$cmd (feche e abra o terminal e rode de novo)" }
}

Passo "Ferramentas Python do Prisma"
uv sync --project .claude/ferramentas --quiet
if ($LASTEXITCODE -eq 0) { Ok "numpy, scipy, soundfile, soxr" } else { Falha "ferramentas Python" }

Passo "Earshot (efeitos sonoros e escuta)"
if (-not (Tem "earshot")) {
  uv tool install --python 3.12 "earshot[mcp] @ git+https://github.com/Leonxlnx/earshot" | Out-Null
  uv tool update-shell | Out-Null; Recarregar-Path
}
if (Tem "earshot") { Ok "earshot" } else { Falha "earshot" }
earshot doctor --fetch | Out-Null
if ($LASTEXITCODE -eq 0) { Ok "modelos de escuta (~1,1 GB)" } else { Falha "modelos do earshot (rode: earshot doctor --fetch)" }

Passo "HyperFrames (montagem e render) e transcrição"
npx --yes hyperframes@0.9.30 doctor | Out-Null; Ok "HyperFrames e navegador de render"
npx --yes hyperframes@0.9.30 models install parakeet | Out-Null
if ($LASTEXITCODE -eq 0) { Ok "transcrição rápida (Parakeet)" } else { Write-Host "  · transcrição usa o whisper (instala sozinho no primeiro uso)" }

Passo "Remotion (motion no estilo padrão)"
if (Test-Path ".claude/ferramentas/remotion/node_modules") { Ok "Remotion" } else {
  Push-Location ".claude/ferramentas/remotion"; npm install --no-fund --no-audit | Out-Null; $code = $LASTEXITCODE; Pop-Location
  if ($code -eq 0) { Ok "Remotion instalado (~600 MB)" } else { Falha "Remotion (rode: cd .claude/ferramentas/remotion; npm install)" }
}

Passo "Instrumentos CC0 para as trilhas (~700 MB)"
uv run --project .claude/ferramentas python .claude/ferramentas/instalar/baixar_instrumentos.py
if ($LASTEXITCODE -eq 0) { Ok "instrumentos" } else { Falha "instrumentos" }

Passo "Voz clonada"
Write-Host "  · Fica para a aula de voz: o VoiceStudio é instalado na primeira vez que você usar /voz."

Passo "Conferindo tudo"
uv run --project .claude/ferramentas python .claude/ferramentas/instalar/verificar.py
if ($Falhas -eq 0) { Write-Host "Instalação concluída." } else { Write-Host "Terminou com $Falhas falha(s). Rode de novo; se continuar, peça ajuda ao Prisma com /instalar." }
