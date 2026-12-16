/**
 * PERFIL DO USUÁRIO — nome e apelido ficam no `user_metadata` do Supabase Auth.
 */
import { useMutation } from "@tanstack/react-query";
import { supabase } from "./supabase";
import { useAuth } from "./auth";

export interface UserProfile {
  name: string;
  nickname: string;
  email: string;
  picture?: string;
}

const texto = (v: unknown): string => (typeof v === "string" ? v : "");

export const useUserProfile = () => {
  const { user } = useAuth();
  const meta = (user?.user_metadata ?? {}) as Record<string, unknown>;

  const profile: UserProfile = {
    name: texto(meta.name),
    nickname: texto(meta.nickname),
    email: user?.email ?? "",
    picture: texto(meta.avatar_url) || undefined,
  };

  return { profile, sub: user?.id ?? "", isPending: false };
};

export const useUpdateUserProfile = () =>
  useMutation({
    mutationFn: async (payload: { name?: string; nickname?: string }) => {
      if (!supabase) throw new Error("Supabase não configurado.");
      const { error } = await supabase.auth.updateUser({ data: payload });
      if (error) throw error;
    },
  });
