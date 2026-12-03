#!/bin/bash
# Instala tudo o que o Prisma usa no Mac. Pode rodar de novo quantas vezes quiser: só instala o que falta.
# uso (de dentro da pasta Prisma Studio):  bash .claude/ferramentas/instalar/instalar-mac.sh
# só a voz clonada (aula de voz / primeiro /voz):  bash .claude/ferramentas/instalar/instalar-mac.sh voz
set -u
cd "$(dirname "$0")/../../.."          # raiz da pasta Prisma Studio
ok()   { printf "  ✓ %s\n" "$1"; }
passo(){ printf "\n▸ %s\n" "$1"; }
falha(){ printf "  ✗ %s\n" "$1"; FALHAS=$((FALHAS+1)); }
FALHAS=0

passo "Homebrew"
if ! command -v brew >/dev/null 2>&1; then
  for b in /opt/homebrew/bin/brew /usr/local/bin/brew; do [ -x "$b" ] && eval "$("$b" shellenv)"; done
fi
if ! command -v brew >/dev/null 2>&1; then
  echo "  O Homebrew não está instalado. Ele pede a sua senha do Mac, então precisa ser você:"
  echo '  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"'
  echo "  Depois rode este instalador de novo."
  exit 1
fi
ok "Homebrew"

# VoiceStudio: só na aula de voz (bash instalar-mac.sh voz)
instalar_voz() {
  if [ -d /Applications/VoiceStudio.app ]; then ok "VoiceStudio"
  elif [ "$(uname -m)" != "arm64" ]; then echo "  · Mac Intel: a voz local não roda. Use a narração gravada ou a ElevenLabs."
  else
    brew tap debpalash/tap >/dev/null 2>&1; brew trust --cask debpalash/tap/voicestudio >/dev/null 2>&1
    brew install --cask debpalash/tap/voicestudio >/dev/null 2>&1 && ok "VoiceStudio instalado (abra o app uma vez para ele terminar a configuração)" || falha "VoiceStudio"
  fi
}
if [ "${1:-}" = "voz" ]; then
  passo "VoiceStudio (sua voz clonada)"
  instalar_voz
  python3 .claude/ferramentas/instalar/verificar.py --voz
  exit "$FALHAS"
fi

passo "Node.js, ffmpeg e uv"
for f in node ffmpeg uv; do
  if command -v "$f" >/dev/null 2>&1; then ok "$f"; else brew install "$f" >/dev/null && ok "$f instalado" || falha "$f"; fi
done

passo "Ferramentas Python do Prisma"
uv sync --project .claude/ferramentas --quiet && ok "numpy, scipy, soundfile, soxr" || falha "ferramentas Python"

passo "Earshot (efeitos sonoros e escuta)"
if ! command -v earshot >/dev/null 2>&1; then
  uv tool install --python 3.12 "earshot[mcp] @ git+https://github.com/Leonxlnx/earshot" >/dev/null 2>&1 && uv tool update-shell >/dev/null 2>&1
  export PATH="$HOME/.local/bin:$PATH"
fi
command -v earshot >/dev/null 2>&1 && ok "earshot" || falha "earshot"
earshot doctor --fetch >/dev/null 2>&1 && ok "modelos de escuta (~1,1 GB)" || falha "modelos do earshot (rode: earshot doctor --fetch)"

passo "HyperFrames (montagem e render) e transcrição"
npx --yes hyperframes@0.9.30 doctor >/dev/null 2>&1; ok "HyperFrames e navegador de render"
npx --yes hyperframes@0.9.30 models install parakeet >/dev/null 2>&1 && ok "transcrição rápida (Parakeet)" || echo "  · transcrição usa o whisper (instala sozinho no primeiro uso)"

passo "Remotion (motion no estilo padrão)"
if [ -d .claude/ferramentas/remotion/node_modules ]; then ok "Remotion"
else (cd .claude/ferramentas/remotion && npm install --no-fund --no-audit >/dev/null 2>&1) && ok "Remotion instalado (~600 MB)" || falha "Remotion (rode: cd .claude/ferramentas/remotion && npm install)"; fi

passo "Instrumentos CC0 para as trilhas (~700 MB)"
uv run --project .claude/ferramentas python .claude/ferramentas/instalar/baixar_instrumentos.py && ok "instrumentos" || falha "instrumentos"

passo "Voz clonada"
echo "  · Fica para a aula de voz: o VoiceStudio é instalado na primeira vez que você usar /voz."

passo "Conferindo tudo"
python3 .claude/ferramentas/instalar/verificar.py
[ "$FALHAS" -eq 0 ] && echo "Instalação concluída." || echo "Terminou com $FALHAS falha(s). Rode de novo; se continuar, peça ajuda ao Prisma com /instalar."
