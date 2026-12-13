"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSessao } from "@/lib/dal";
import { lojaSchema, type LojaInput } from "@/lib/schemas/auth";

export async function criarLoja(input: LojaInput): Promise<{ erro?: string }> {
  await getSessao();
  const parsed = lojaSchema.safeParse(input);
  if (!parsed.success) return { erro: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  const { error } = await supabase.schema("core").rpc("criar_loja", { p_nome: parsed.data.nome });
  if (error) return { erro: error.message };

  if (parsed.data.exemplo) {
    const { error: e2 } = await supabase.schema("beads").rpc("carregar_exemplo");
    if (e2) return { erro: `Loja criada, mas o exemplo falhou: ${e2.message}` };
  }
  redirect("/");
}
