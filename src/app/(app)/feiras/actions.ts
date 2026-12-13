"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { eventoItensSchema, eventoSchema, vazioParaNull, type EventoInput, type EventoItensInput } from "@/lib/schemas/beads";

export type Resultado = { erro?: string; ok?: string };

function revalidar(id?: number) {
  revalidatePath("/feiras");
  if (id) revalidatePath(`/feiras/${id}`);
  revalidatePath("/vender");
  revalidatePath("/");
}

export async function salvarEvento(id: number | null, input: EventoInput): Promise<Resultado> {
  await exigirLoja();
  const p = eventoSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const d = p.data;
  const linha = {
    nome: d.nome,
    data: d.data,
    local: vazioParaNull(d.local),
    taxa_fixa: d.taxa_fixa,
    taxa_perc: d.taxa_pct / 100,
    outros_custos: d.outros_custos,
    observacoes: vazioParaNull(d.observacoes),
  };
  const tb = (await createClient()).schema("core").from("evento");
  const { data, error } = id ? await tb.update(linha).eq("id", id).select("id").single() : await tb.insert(linha).select("id").single();
  if (error) return { erro: error.message };
  revalidar(data.id);
  if (!id) redirect(`/feiras/${data.id}`);
  return { ok: "Feira salva." };
}

// Substitui a lista do que foi levado (não mexe no estoque: só registra)
export async function salvarItens(id: number, input: EventoItensInput): Promise<Resultado> {
  await exigirLoja();
  const p = eventoItensSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const tb = (await createClient()).schema("beads").from("evento_item");
  const { error } = await tb.delete().eq("evento_id", id);
  if (error) return { erro: error.message };
  const linhas = p.data.itens.filter((i) => i.qtd_levada > 0).map((i) => ({ evento_id: id, ...i }));
  if (linhas.length) {
    const { error: e2 } = await tb.insert(linhas);
    if (e2) return { erro: e2.message };
  }
  revalidar(id);
  return { ok: "Lista do que foi levado salva." };
}

export async function alternarEncerrado(id: number, encerrado: boolean): Promise<Resultado> {
  await exigirLoja();
  const { error } = await (await createClient()).schema("core").from("evento").update({ encerrado }).eq("id", id);
  if (error) return { erro: error.message };
  revalidar(id);
  return { ok: encerrado ? "Feira encerrada." : "Feira reaberta." };
}

export async function excluirEvento(id: number): Promise<Resultado> {
  await exigirLoja();
  const { error } = await (await createClient()).schema("core").from("evento").delete().eq("id", id);
  if (error) return { erro: error.message };
  revalidar();
  redirect("/feiras");
}
