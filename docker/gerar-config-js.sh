#!/bin/sh
# Escreve /config.js com os valores do .env (ver src/config.ts).
# Roda toda vez que o contêiner sobe: mudou o .env? `docker compose up -d` e pronto.
set -e
esc() { printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g'; }
cat > /usr/share/nginx/html/config.js <<JS
window.__SMARTFARM_CONFIG__ = {
  API_BASE_URL: "$(esc "${API_BASE_URL:-}")",
  SUPABASE_URL: "$(esc "${SUPABASE_URL:-}")",
  SUPABASE_ANON_KEY: "$(esc "${SUPABASE_ANON_KEY:-}")",
  MAP_TILE_URL: "$(esc "${MAP_TILE_URL:-}")",
  MAP_TILE_API_KEY: "$(esc "${MAP_TILE_API_KEY:-}")"
};
JS
echo "config.js gerado (SUPABASE_URL=${SUPABASE_URL:-<vazio>}, API_UPSTREAM=${API_UPSTREAM})"
