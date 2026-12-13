"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { ajusteSchema, type AjusteInput } from "@/lib/schemas/beads";

export async function ajustarProduto(produtoId: number, input: AjusteInput): Promise<{ erro?: string; ok?: string }> {
  await exigirLoja();
  const p = ajusteSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const { error } = await (await createClient())
    .schema("beads")
    .from("movimento_produto")
    .insert({ produto_id: produtoId, qtd: p.data.qtd, origem: "ajuste", obs: p.data.obs });
  if (error) return { erro: error.message };
  revalidatePath("/estoque");
  revalidatePath("/produtos", "layout");
  revalidatePath("/vender");
  return { ok: `Ajuste de ${p.data.qtd > 0 ? "+" : ""}${p.data.qtd} registrado.` };
}
