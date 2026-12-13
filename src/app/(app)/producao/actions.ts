"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import {
  ETAPAS,
  STATUS_LOTE,
  loteSchema,
  tempoManualSchema,
  vazioParaNull,
  type LoteInput,
  type TempoManualInput,
} from "@/lib/schemas/beads";

export type Resultado = { erro?: string; ok?: string };

function revalidar(id?: number) {
  revalidatePath("/producao");
  if (id) revalidatePath(`/producao/${id}`);
  revalidatePath("/cores", "layout");
  revalidatePath("/acabamentos", "layout");
  revalidatePath("/produtos", "layout");
  revalidatePath("/estoque");
  revalidatePath("/");
}

const beads = async () => (await createClient()).schema("beads");

export async function salvarLote(id: number | null, input: LoteInput): Promise<Resultado> {
  await exigirLoja();
  const p = loteSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const d = p.data;
  const linha = {
    produto_id: d.produto_id,
    qtd: d.qtd,
    data: d.data,
    perc_perda: d.perc_perda_pct != null ? d.perc_perda_pct / 100 : null,
    encomenda_id: d.encomenda_id ?? null,
    observacoes: vazioParaNull(d.observacoes),
  };
  const tb = (await beads()).from("lote_producao");
  const { data, error } = id ? await tb.update(linha).eq("id", id).select("id").single() : await tb.insert(linha).select("id").single();
  if (error) return { erro: error.message };
  revalidar(data.id);
  if (!id) redirect(`/producao/${data.id}`);
  return { ok: "Lote salvo." };
}

export async function mudarStatus(id: number, status: (typeof STATUS_LOTE)[number]): Promise<Resultado> {
  await exigirLoja();
  if (status === "pronto") return { erro: "Use “Concluir lote” para marcar como pronto." };
  const { error } = await (await beads()).from("lote_producao").update({ status }).eq("id", id).neq("status", "pronto");
  if (error) return { erro: error.message };
  revalidar(id);
  return {};
}

export async function concluirLote(id: number): Promise<Resultado> {
  await exigirLoja();
  const b = await beads();
  const { error } = await b.rpc("parar_cronometro");
  if (error) return { erro: error.message };
  const { error: e2 } = await b.rpc("concluir_lote", { p_lote_id: id });
  if (e2) return { erro: e2.message };
  revalidar(id);
  return { ok: "Lote concluído: estoque de beads e acabamentos baixado e produtos somados ao estoque." };
}

export async function reabrirLote(id: number): Promise<Resultado> {
  await exigirLoja();
  const { error } = await (await beads()).rpc("reabrir_lote", { p_lote_id: id });
  if (error) return { erro: error.message };
  revalidar(id);
  return { ok: "Lote reaberto: as baixas e entradas foram desfeitas." };
}

export async function iniciarCronometro(id: number, etapa: (typeof ETAPAS)[number]): Promise<Resultado> {
  await exigirLoja();
  if (!ETAPAS.includes(etapa)) return { erro: "Etapa inválida" };
  const { error } = await (await beads()).rpc("iniciar_cronometro", { p_lote_id: id, p_etapa: etapa });
  if (error) return { erro: error.message };
  revalidar(id);
  return {};
}

export async function pararCronometro(id: number): Promise<Resultado> {
  await exigirLoja();
  const { error } = await (await beads()).rpc("parar_cronometro");
  if (error) return { erro: error.message };
  revalidar(id);
  return {};
}

export async function registrarTempo(id: number, input: TempoManualInput): Promise<Resultado> {
  await exigirLoja();
  const p = tempoManualSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const { error } = await (await beads())
    .from("lote_tempo")
    .insert({ lote_id: id, etapa: p.data.etapa, minutos_manual: p.data.minutos });
  if (error) return { erro: error.message };
  revalidar(id);
  return { ok: `${p.data.minutos} min registrados.` };
}

export async function excluirTempo(loteId: number, tempoId: number): Promise<Resultado> {
  await exigirLoja();
  const { error } = await (await beads()).from("lote_tempo").delete().eq("id", tempoId);
  if (error) return { erro: error.message };
  revalidar(loteId);
  return {};
}

export async function excluirLote(id: number): Promise<Resultado> {
  await exigirLoja();
  const { error } = await (await beads()).from("lote_producao").delete().eq("id", id).neq("status", "pronto");
  if (error) return { erro: error.message };
  revalidar();
  redirect("/producao");
}
