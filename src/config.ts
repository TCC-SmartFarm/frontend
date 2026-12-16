/**
 * CONFIGURAÇÃO DO PAINEL — tudo o que muda de uma instalação para outra.
 *
 * De onde vêm os valores (o primeiro que existir vence):
 *   1. `public/config.js` → em produção (Docker) este arquivo é gerado na
 *      subida do contêiner a partir do `.env`. Para mudar um valor, edite o
 *      `.env` e reinicie o contêiner; não precisa rebuildar.
 *   2. Variáveis `VITE_*` do arquivo `.env` → usadas no `npm run dev`.
 *
 * Tudo aqui vai para o navegador e qualquer um consegue ler. Nunca coloque
 * senha ou chave secreta (a `sb_secret_` do Supabase, por exemplo).
 */

type RuntimeConfig = Partial<{
  API_BASE_URL: string;
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
  MAP_TILE_URL: string;
  MAP_TILE_API_KEY: string;
}>;

declare global {
  interface Window {
    __SMARTFARM_CONFIG__?: RuntimeConfig;
  }
}

const runtime: RuntimeConfig = (typeof window !== "undefined" && window.__SMARTFARM_CONFIG__) || {};

/** Valor do config.js; se vazio, o do .env; se vazio, o padrão. */
const pick = (runtimeValue: string | undefined, viteValue: string | undefined, fallback = "") =>
  runtimeValue?.trim() || viteValue?.trim() || fallback;

export const config = {
  /**
   * Endereço do api-service (back-end em Go).
   * Vazio = mesmo endereço do painel: no Docker, o nginx repassa /api para o
   * api-service. No `npm run dev`, use http://localhost:3000.
   */
  apiBaseUrl: pick(runtime.API_BASE_URL, import.meta.env.VITE_API_BASE_URL),

  /** Projeto do Supabase: login dos usuários e cadastro dos sensores. */
  supabaseUrl: pick(runtime.SUPABASE_URL, import.meta.env.VITE_SUPABASE_URL),
  /** Chave pública (anon ou sb_publishable_). Nunca a secreta. */
  supabaseAnonKey: pick(runtime.SUPABASE_ANON_KEY, import.meta.env.VITE_SUPABASE_ANON_KEY),

  /** Mapa. Vazio = Carto (exige MAP_TILE_API_KEY) ou troque por outro provedor. */
  mapTileUrl: pick(runtime.MAP_TILE_URL, import.meta.env.VITE_MAP_TILE_URL),
  mapTileApiKey: pick(runtime.MAP_TILE_API_KEY, import.meta.env.VITE_MAP_TILE_API_KEY),
} as const;
