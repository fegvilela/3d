"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import {
  modeloSchema,
  produtoSchema,
  receitaSchema,
  variacaoSchema,
  vazioParaNull,
  type ModeloInput,
  type ProdutoInput,
  type ReceitaInput,
  type VariacaoInput,
} from "@/lib/schemas/beads";

export type Resultado = { erro?: string; ok?: string };

const linha = (d: ModeloInput) => ({
  nome: d.nome,
  largura: d.largura ?? null,
  altura: d.altura ?? null,
  tipo_placa: vazioParaNull(d.tipo_placa),
  complexidade: d.complexidade,
  minutos_estimados_un: d.minutos_estimados_un ?? null,
  observacoes: vazioParaNull(d.observacoes),
});

function revalidar(id?: number) {
  revalidatePath("/modelos");
  if (id) revalidatePath(`/modelos/${id}`);
  revalidatePath("/produtos", "layout");
  revalidatePath("/");
}

export async function salvarModelo(id: number | null, input: ModeloInput): Promise<Resultado> {
  await exigirLoja();
  const p = modeloSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const tb = (await createClient()).schema("beads").from("modelo");
  const { data, error } = id
    ? await tb.update(linha(p.data)).eq("id", id).select("id").single()
    : await tb.insert(linha(p.data)).select("id").single();
  if (error) return { erro: error.message };
  revalidar(data.id);
  if (!id) redirect(`/modelos/${data.id}`);
  return { ok: "Modelo salvo." };
}

export async function salvarFotoModelo(id: number, path: string): Promise<Resultado> {
  await exigirLoja();
  const { error } = await (await createClient()).schema("beads").from("modelo").update({ foto_path: path }).eq("id", id);
  if (error) return { erro: error.message };
  revalidar(id);
  return {};
}

export async function alternarAtivoModelo(id: number, ativo: boolean) {
  await exigirLoja();
  const { error } = await (await createClient()).schema("beads").from("modelo").update({ ativo }).eq("id", id);
  if (error) throw error;
  revalidar(id);
}

export async function salvarReceita(modeloId: number, input: ReceitaInput): Promise<Resultado> {
  await exigirLoja();
  const p = receitaSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const { error } = await (await createClient())
    .schema("beads")
    .rpc("salvar_receita", { p_modelo_id: modeloId, p_itens: p.data.itens });
  if (error) return { erro: error.message };
  revalidar(modeloId);
  const total = p.data.itens.reduce((s, i) => s + i.qtd, 0);
  return { ok: `Receita salva: ${total.toLocaleString("pt-BR")} beads.` };
}

export async function salvarVariacao(modeloId: number, variacaoId: number | null, input: VariacaoInput): Promise<Resultado> {
  await exigirLoja();
  const p = variacaoSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const { error } = await (await createClient()).schema("beads").rpc("salvar_variacao", {
    p_modelo_id: modeloId,
    p_variacao_id: variacaoId as number,
    p_nome: p.data.nome,
    p_trocas: p.data.trocas,
  });
  if (error) return { erro: error.code === "23505" ? "Já existe uma variação com esse nome." : error.message };
  revalidar(modeloId);
  return { ok: `Variação "${p.data.nome}" salva.` };
}

export async function excluirVariacao(modeloId: number, variacaoId: number): Promise<Resultado> {
  await exigirLoja();
  const { error } = await (await createClient())
    .schema("beads")
    .from("modelo_variacao")
    .delete()
    .eq("id", variacaoId)
    .neq("nome", "Padrão");
  if (error) return { erro: error.code === "23503" ? "Essa variação já tem produção ou vendas; desative os produtos em vez de excluir." : error.message };
  revalidar(modeloId);
  return {};
}

export async function criarProduto(modeloId: number, input: ProdutoInput): Promise<Resultado> {
  await exigirLoja();
  const p = produtoSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const d = p.data;
  const { data, error } = await (await createClient())
    .schema("beads")
    .from("produto")
    .insert({
      variacao_id: d.variacao_id,
      tipo: d.tipo,
      preco_praticado: d.preco_praticado ?? null,
      margem_desejada: d.margem_desejada_pct != null ? d.margem_desejada_pct / 100 : null,
      minutos_extra_un: d.minutos_extra_un,
    })
    .select("id")
    .single();
  if (error) return { erro: error.code === "23505" ? "Essa variação já tem um produto desse formato." : error.message };
  revalidar(modeloId);
  redirect(`/produtos/${data.id}`);
}
