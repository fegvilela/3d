"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { STATUS_ENCOMENDA, encomendaSchema, vazioParaNull, type EncomendaInput } from "@/lib/schemas/beads";

export type Resultado = { erro?: string; ok?: string };

function revalidar(id?: number) {
  revalidatePath("/encomendas");
  if (id) revalidatePath(`/encomendas/${id}`);
  revalidatePath("/producao", "layout");
  revalidatePath("/vender");
  revalidatePath("/estoque");
  revalidatePath("/");
}

const beads = async () => (await createClient()).schema("beads");

export async function salvarEncomenda(id: number | null, input: EncomendaInput): Promise<Resultado> {
  await exigirLoja();
  const p = encomendaSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const d = p.data;
  const b = await beads();
  if (id) {
    const { data: atual } = await b.from("encomenda").select("status").eq("id", id).single();
    if (atual?.status === "entregue") return { erro: "Encomenda já entregue: não dá para editar." };
  }
  const linha = {
    cliente_nome: d.cliente_nome,
    contato: vazioParaNull(d.contato),
    data_pedido: d.data_pedido,
    prazo: d.prazo || null,
    sinal_pago: d.sinal_pago,
    observacoes: vazioParaNull(d.observacoes),
  };
  const tb = b.from("encomenda");
  const { data, error } = id ? await tb.update(linha).eq("id", id).select("id").single() : await tb.insert(linha).select("id").single();
  if (error) return { erro: error.message };
  // Itens: substitui a lista inteira
  const { error: e2 } = await b.from("encomenda_item").delete().eq("encomenda_id", data.id);
  if (e2) return { erro: e2.message };
  const { error: e3 } = await b.from("encomenda_item").insert(
    d.itens.map((i) => ({
      encomenda_id: data.id,
      produto_id: i.produto_id ?? null,
      descricao: vazioParaNull(i.descricao),
      qtd: i.qtd,
      preco_unit: i.preco_unit,
    })),
  );
  if (e3) return { erro: e3.message };
  revalidar(data.id);
  if (!id) redirect(`/encomendas/${data.id}`);
  return { ok: "Encomenda salva." };
}

export async function mudarStatusEncomenda(id: number, status: (typeof STATUS_ENCOMENDA)[number]): Promise<Resultado> {
  await exigirLoja();
  if (status === "entregue") return { erro: "Use “Entregar” para registrar a venda." };
  const { error } = await (await beads()).from("encomenda").update({ status }).eq("id", id).neq("status", "entregue");
  if (error) return { erro: error.message };
  revalidar(id);
  return {};
}

// Cria um lote de produção para cada item com produto que ainda não tem lote
export async function criarLotes(id: number): Promise<Resultado> {
  await exigirLoja();
  const b = await beads();
  const [itens, lotes] = await Promise.all([
    b.from("encomenda_item").select("produto_id, qtd").eq("encomenda_id", id).not("produto_id", "is", null),
    b.from("lote_producao").select("produto_id").eq("encomenda_id", id).neq("status", "cancelado"),
  ]);
  if (itens.error ?? lotes.error) return { erro: (itens.error ?? lotes.error)!.message };
  const ja = new Set((lotes.data ?? []).map((l) => l.produto_id));
  const novos = (itens.data ?? []).filter((i) => !ja.has(i.produto_id!)).map((i) => ({ produto_id: i.produto_id!, qtd: i.qtd, encomenda_id: id }));
  if (!novos.length) return { erro: "Todos os itens com produto já têm lote." };
  const { error } = await b.from("lote_producao").insert(novos);
  if (error) return { erro: error.message };
  await b.from("encomenda").update({ status: "em_producao" }).eq("id", id).in("status", ["orcamento", "confirmada"]);
  revalidar(id);
  return { ok: `${novos.length} lote(s) criado(s) na Produção.` };
}

export async function entregar(id: number, formaId: number): Promise<Resultado> {
  await exigirLoja();
  if (!formaId) return { erro: "Escolha a forma de pagamento." };
  const { data, error } = await (await beads()).rpc("entregar_encomenda", { p_encomenda_id: id, p_forma_pagamento_id: formaId });
  if (error) return { erro: error.message };
  revalidar(id);
  return { ok: `Encomenda entregue: ${data} venda(s) registrada(s) e estoque baixado.` };
}

export async function excluirEncomenda(id: number): Promise<Resultado> {
  await exigirLoja();
  const b = await beads();
  const { count } = await b.from("venda").select("id", { count: "exact", head: true }).eq("encomenda_id", id);
  if (count) return { erro: "Essa encomenda já tem vendas. Exclua as vendas antes." };
  const { error } = await b.from("encomenda").delete().eq("id", id);
  if (error) return { erro: error.message };
  revalidar();
  redirect("/encomendas");
}
