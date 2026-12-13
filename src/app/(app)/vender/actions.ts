"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { vendaSchema, type VendaInput } from "@/lib/schemas/beads";

function revalidar() {
  revalidatePath("/vender");
  revalidatePath("/estoque");
  revalidatePath("/feiras", "layout");
  revalidatePath("/acertos");
  revalidatePath("/produtos", "layout");
  revalidatePath("/");
}

export async function registrarVenda(input: VendaInput): Promise<{ erro?: string; ok?: string }> {
  await exigirLoja();
  const p = vendaSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const d = p.data;
  const linhas = d.itens.map((i) => ({
    produto_id: i.produto_id,
    qtd: i.qtd,
    preco_unit: i.preco_unit,
    forma_pagamento_id: d.forma_pagamento_id,
    canal: d.canal,
    evento_id: d.canal === "feira" ? (d.evento_id ?? null) : null,
  }));
  const { error } = await (await createClient()).schema("beads").from("venda").insert(linhas);
  if (error) return { erro: error.message };
  revalidar();
  const total = d.itens.reduce((s, i) => s + i.qtd * i.preco_unit, 0);
  const pecas = d.itens.reduce((s, i) => s + i.qtd, 0);
  return { ok: `Venda registrada: ${pecas} peça${pecas > 1 ? "s" : ""}, ${total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}.` };
}

export async function excluirVenda(id: number): Promise<{ erro?: string }> {
  await exigirLoja();
  const { error } = await (await createClient()).schema("beads").from("venda").delete().eq("id", id).is("acerto_id", null);
  if (error) return { erro: error.message };
  revalidar();
  return {};
}
