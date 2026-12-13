"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { membroSchema, type MembroInput } from "@/lib/schemas/auth";

export async function adicionarMembro(input: MembroInput): Promise<{ erro?: string; ok?: string }> {
  const loja = await exigirLoja();
  const parsed = membroSchema.safeParse(input);
  if (!parsed.success) return { erro: "E-mail inválido." };

  const supabase = await createClient();
  const { error } = await supabase
    .schema("core")
    .rpc("adicionar_membro", { p_loja_id: loja.id, p_email: parsed.data.email });
  if (error) return { erro: error.message };
  revalidatePath("/configuracoes");
  return { ok: `${parsed.data.email} agora é membro da loja.` };
}

export async function carregarExemplo(): Promise<{ erro?: string; ok?: string }> {
  await exigirLoja();
  const supabase = await createClient();
  const { error } = await supabase.schema("beads").rpc("carregar_exemplo");
  if (error) return { erro: error.message };
  revalidatePath("/", "layout");
  return { ok: "Dados de exemplo carregados." };
}
