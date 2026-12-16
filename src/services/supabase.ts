import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { config } from "@/config";

/**
 * Cliente único do Supabase. Faz duas coisas:
 *   - login (Supabase Auth): guarda a sessão no navegador e renova o token
 *     sozinho;
 *   - leitura e gravação da tabela `users` (cadastro dos sensores).
 *
 * Como o login também é do Supabase, toda consulta já sai com o token do
 * usuário e o RLS (Row Level Security) deixa cada um ver só a própria linha.
 *
 * `null` quando o SUPABASE_URL ou o SUPABASE_ANON_KEY não foram configurados
 * (ver src/config.ts).
 */
export const supabase: SupabaseClient | null =
  config.supabaseUrl && config.supabaseAnonKey
    ? createClient(config.supabaseUrl, config.supabaseAnonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      })
    : null;
