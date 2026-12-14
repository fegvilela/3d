import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Sessao = { userId: string; email: string };

// Data Access Layer: toda página/ação valida a sessão por aqui.
export const getSessao = cache(async (): Promise<Sessao> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) redirect("/login");
  return { userId: claims.sub, email: String(claims.email ?? "") };
});

export const getLoja = cache(async () => {
  await getSessao();
  const supabase = await createClient();
  const { data, error } = await supabase
    .schema("core")
    .from("loja")
    .select("id, nome, divisao_lucro_perc")
    .order("id")
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
});

// Para páginas dentro do app: exige sessão e loja criada.
export async function exigirLoja() {
  const loja = await getLoja();
  if (!loja) redirect("/onboarding");
  return loja;
}
