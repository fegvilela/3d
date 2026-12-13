"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { produtoAcabamentosSchema, produtoSchema, type ProdutoAcabamentosInput, type ProdutoInput } from "@/lib/schemas/beads";

export type Resultado = { erro?: string; ok?: string };

function revalidar(id: number) {
  revalidatePath(`/produtos/${id}`);
  revalidatePath("/produtos");
  revalidatePath("/modelos", "layout");
  revalidatePath("/");
}

export async function editarProduto(id: number, input: ProdutoInput): Promise<Resultado> {
  await exigirLoja();
  const p = produtoSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const d = p.data;
  const { error } = await (await createClient())
    .schema("beads")
    .from("produto")
    .update({
      tipo: d.tipo,
      preco_praticado: d.preco_praticado ?? null,
      margem_desejada: d.margem_desejada_pct != null ? d.margem_desejada_pct / 100 : null,
      minutos_extra_un: d.minutos_extra_un,
    })
    .eq("id", id);
  if (error) return { erro: error.code === "23505" ? "Essa variação já tem um produto desse formato." : error.message };
  revalidar(id);
  return { ok: "Produto salvo." };
}

export async function salvarAcabamentosProduto(id: number, input: ProdutoAcabamentosInput): Promise<Resultado> {
  await exigirLoja();
  const p = produtoAcabamentosSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const { error } = await (await createClient())
    .schema("beads")
    .rpc("salvar_acabamentos_produto", { p_produto_id: id, p_itens: p.data.itens });
  if (error) return { erro: error.message };
  revalidar(id);
  return { ok: "Acabamentos salvos." };
}

export async function salvarFotoProduto(id: number, path: string): Promise<Resultado> {
  await exigirLoja();
  const { error } = await (await createClient()).schema("beads").from("produto").update({ foto_path: path }).eq("id", id);
  if (error) return { erro: error.message };
  revalidar(id);
  return {};
}

export async function alternarAtivoProduto(id: number, ativo: boolean) {
  await exigirLoja();
  z.number().int().parse(id);
  const { error } = await (await createClient()).schema("beads").from("produto").update({ ativo }).eq("id", id);
  if (error) throw error;
  revalidar(id);
}
