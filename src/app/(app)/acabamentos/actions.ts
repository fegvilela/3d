"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import {
  acabamentoSchema,
  ajusteSchema,
  compraAcabamentoSchema,
  vazioParaNull,
  type AcabamentoInput,
  type AjusteInput,
  type CompraAcabamentoInput,
} from "@/lib/schemas/beads";

export type Resultado = { erro?: string; ok?: string };

const linha = (d: AcabamentoInput) => ({
  nome: d.nome,
  unidade: d.unidade,
  custo_unitario: d.custo_unitario,
  estoque_minimo: d.estoque_minimo,
  link_anuncio: vazioParaNull(d.link_anuncio),
});

export async function salvarAcabamento(id: number | null, input: AcabamentoInput): Promise<Resultado> {
  await exigirLoja();
  const p = acabamentoSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const tb = (await createClient()).schema("beads").from("acabamento");
  const { data, error } = id
    ? await tb.update(linha(p.data)).eq("id", id).select("id").single()
    : await tb.insert(linha(p.data)).select("id").single();
  if (error) return { erro: error.code === "23505" ? "Já existe um acabamento com esse nome." : error.message };
  revalidatePath("/acabamentos", "layout");
  if (!id) redirect(`/acabamentos/${data.id}`);
  return { ok: "Acabamento salvo." };
}

export async function registrarCompraAcabamento(input: CompraAcabamentoInput): Promise<Resultado> {
  await exigirLoja();
  const p = compraAcabamentoSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const d = p.data;
  const { error } = await (await createClient())
    .schema("beads")
    .from("movimento_acabamento")
    .insert({
      acabamento_id: d.acabamento_id,
      data: `${d.data}T12:00:00-03:00`,
      qtd: d.qtd,
      valor_pago: d.valor_pago,
      link_anuncio: vazioParaNull(d.link_anuncio),
      origem: "compra",
    });
  if (error) return { erro: error.message };
  revalidatePath("/acabamentos", "layout");
  return { ok: `Compra de ${d.qtd} registrada. O custo unitário foi recalculado.` };
}

export async function ajustarAcabamento(id: number, input: AjusteInput): Promise<Resultado> {
  await exigirLoja();
  const p = ajusteSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const { error } = await (await createClient())
    .schema("beads")
    .from("movimento_acabamento")
    .insert({ acabamento_id: id, qtd: p.data.qtd, origem: "ajuste" });
  if (error) return { erro: error.message };
  revalidatePath("/acabamentos", "layout");
  return { ok: `Ajuste de ${p.data.qtd > 0 ? "+" : ""}${p.data.qtd} registrado.` };
}

export async function excluirMovimentoAcabamento(id: number) {
  await exigirLoja();
  const { error } = await (await createClient()).schema("beads").from("movimento_acabamento").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/acabamentos", "layout");
}
