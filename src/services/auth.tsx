/* eslint-disable react-refresh/only-export-components -- este arquivo junta o provider e os hooks de login de propósito */
/**
 * LOGIN — tudo sobre autenticação fica neste arquivo.
 *
 * O login é do Supabase Auth (e-mail e senha). O `AuthProvider` acompanha a
 * sessão e os hooks abaixo são o que o resto do painel usa:
 *
 *   useAuth()      → usuário, entrar, criar conta, sair, trocar senha
 *   useUserId()    → id do usuário, que vai na URL das rotas do api-service
 *   useAuthToken() → token de acesso, enviado no cabeçalho Authorization
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { ROUTES } from "@/constants/routes";

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  session: null,
  isAuthenticated: false,
  isLoading: true,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  // Sem Supabase configurado não há o que esperar.
  const [isLoading, setIsLoading] = useState(supabase !== null);

  useEffect(() => {
    if (!supabase) {
      console.error("[auth] Supabase não configurado: preencha SUPABASE_URL e SUPABASE_ANON_KEY.");
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setIsLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      session,
      isAuthenticated: !!session,
      isLoading,
    }),
    [session, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

const semSupabase = () => new Error("Supabase não configurado (veja src/config.ts).");

/** Traduz as mensagens mais comuns do Supabase Auth. */
export const traduzirErroDeLogin = (message: string): string => {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "E-mail ou senha incorretos.";
  if (m.includes("email not confirmed")) return "Confirme seu e-mail antes de entrar (veja sua caixa de entrada).";
  if (m.includes("already registered")) return "Já existe uma conta com este e-mail.";
  if (m.includes("password should be at least")) return "A senha precisa ter pelo menos 6 caracteres.";
  if (m.includes("rate limit")) return "Muitas tentativas. Espere um pouco e tente de novo.";
  return message;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) throw semSupabase();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(traduzirErroDeLogin(error.message));
  }, []);

  /** Devolve `true` se a conta já entrou logada (confirmação de e-mail desligada). */
  const signUp = useCallback(async (email: string, password: string, name: string) => {
    if (!supabase) throw semSupabase();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
        emailRedirectTo: `${window.location.origin}${ROUTES.DASHBOARD}`,
      },
    });
    if (error) throw new Error(traduzirErroDeLogin(error.message));
    return !!data.session;
  }, []);

  /** Envia o e-mail de redefinição. O link abre o painel já logado, em Configurações. */
  const resetPassword = useCallback(async (email: string) => {
    if (!supabase) throw semSupabase();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}${ROUTES.DASHBOARD_SETTINGS}`,
    });
    if (error) throw new Error(traduzirErroDeLogin(error.message));
  }, []);

  const changePassword = useCallback(async (newPassword: string) => {
    if (!supabase) throw semSupabase();
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw new Error(traduzirErroDeLogin(error.message));
  }, []);

  const signOut = useCallback(async () => {
    await supabase?.auth.signOut();
  }, []);

  return { ...ctx, signIn, signUp, resetPassword, changePassword, signOut };
};

/**
 * Id do usuário perante o back-end: vai na URL das rotas de sensores e na
 * coluna `userId` da tabela `users`. É o id (UUID) do usuário no Supabase Auth.
 */
export const useUserId = () => {
  const { user, isAuthenticated } = useContext(AuthContext);
  return { userId: user?.id ?? "", isAuthenticated };
};

/** Token de acesso atual. O Supabase renova sozinho quando está para vencer. */
export const useAuthToken = () => {
  const { isAuthenticated } = useContext(AuthContext);

  const getToken = useCallback(async (): Promise<string> => {
    if (!supabase) throw semSupabase();
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw new Error("Sessão expirada. Entre novamente.");
    return data.session.access_token;
  }, []);

  return { getToken, isAuthenticated };
};
