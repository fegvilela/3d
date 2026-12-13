"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import {
  ajusteSchema,
  compraBeadSchema,
  corSchema,
  vazioParaNull,
  type AjusteInput,
  type CompraBeadInput,
  type CorInput,
} from "@/lib/schemas/beads";

export type Resultado = { erro?: string; ok?: string };

function mensagem(e: { code?: string; message: string }) {
  if (e.code === "23505") return "Já existe uma cor com esse nome, marca e tamanho.";
  return e.message;
}

function linhaCor(d: CorInput) {
  return {
    nome: d.nome,
    hex: d.hex.toUpperCase(),
    marca: d.marca,
    codigo_fabricante: vazioParaNull(d.codigo_fabricante),
    tamanho: d.tamanho,
    beads_por_grama: d.beads_por_grama ?? null,
    estoque_minimo: d.estoque_minimo,
  };
}

export async function criarCor(input: CorInput): Promise<Resultado> {
  await exigirLoja();
  const p = corSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const supabase = await createClient();
  const { data, error } = await supabase.schema("beads").from("cor").insert(linhaCor(p.data)).select("id").single();
  if (error) return { erro: mensagem(error) };
  revalidatePath("/cores");
  redirect(`/cores/${data.id}`);
}

export async function editarCor(id: number, input: CorInput): Promise<Resultado> {
  await exigirLoja();
  const p = corSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const supabase = await createClient();
  const { error } = await supabase.schema("beads").from("cor").update(linhaCor(p.data)).eq("id", id);
  if (error) return { erro: mensagem(error) };
  revalidatePath("/cores", "layout");
  return { ok: "Cor salva." };
}

export async function alternarAtivo(id: number, ativo: boolean) {
  await exigirLoja();
  const supabase = await createClient();
  const { error } = await supabase.schema("beads").from("cor").update({ ativo }).eq("id", id);
  if (error) throw error;
  revalidatePath("/cores", "layout");
}

export async function ajustarEstoque(corId: number, input: AjusteInput): Promise<Resultado> {
  await exigirLoja();
  const p = ajusteSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const supabase = await createClient();
  const { error } = await supabase
    .schema("beads")
    .from("movimento_bead")
    .insert({ cor_id: corId, qtd: p.data.qtd, origem: "ajuste", obs: p.data.obs });
  if (error) return { erro: error.message };
  revalidatePath("/cores", "layout");
  return { ok: `Ajuste de ${p.data.qtd > 0 ? "+" : ""}${p.data.qtd} beads registrado.` };
}

export async function registrarCompra(input: CompraBeadInput): Promise<Resultado> {
  await exigirLoja();
  const p = compraBeadSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const d = p.data;
  const supabase = await createClient();
  const beads = supabase.schema("beads");

  // Em gramas: converte pela taxa de beads por grama da cor (ou do padrão do tamanho)
  let qtdBeads = Math.round(d.quantidade);
  let pesoG: number | null = null;
  if (d.unidade === "gramas") {
    const { data: cor, error } = await beads
      .from("v_cor_estoque")
      .select("beads_por_grama")
      .eq("cor_id", d.cor_id)
      .single();
    if (error || !cor?.beads_por_grama) return { erro: "Não achei a conversão de gramas dessa cor." };
    pesoG = d.quantidade;
    qtdBeads = Math.round(d.quantidade * Number(cor.beads_por_grama));
  }
  if (qtdBeads <= 0) return { erro: "A quantidade de beads ficou zerada." };

  const { error } = await beads.from("compra_bead").insert({
    cor_id: d.cor_id,
    data: d.data,
    qtd_beads: qtdBeads,
    peso_g: pesoG,
    valor_pago: d.valor_pago,
    fornecedor: vazioParaNull(d.fornecedor),
    link_anuncio: vazioParaNull(d.link_anuncio),
    observacoes: vazioParaNull(d.observacoes),
  });
  if (error) return { erro: error.message };
  revalidatePath("/cores", "layout");
  revalidatePath("/");
  return { ok: `Compra registrada: ${qtdBeads.toLocaleString("pt-BR")} beads.` };
}

export async function excluirCompra(id: number) {
  await exigirLoja();
  const supabase = await createClient();
  // O movimento de estoque da compra é apagado junto (on delete cascade)
  const { error } = await supabase.schema("beads").from("compra_bead").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/cores", "layout");
}
