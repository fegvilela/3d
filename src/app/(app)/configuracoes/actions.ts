"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { membroSchema, type MembroInput } from "@/lib/schemas/auth";
import { configSchema, formaPagamentoSchema, type ConfigInput, type FormaPagamentoInput } from "@/lib/schemas/beads";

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


export async function salvarConfig(input: ConfigInput): Promise<{ erro?: string; ok?: string }> {
  const loja = await exigirLoja();
  const p = configSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const d = p.data;
  if (d.margem_pct + d.taxa_venda_pct >= 100) return { erro: "Margem + taxa de venda precisa ficar abaixo de 100%." };
  const { error } = await (await createClient())
    .schema("beads")
    .from("configuracao")
    .update({
      valor_hora: d.valor_hora,
      perc_perda_padrao: d.perc_perda_pct / 100,
      indireto_tipo: d.indireto_tipo,
      indireto_valor: d.indireto_tipo === "percentual" ? d.indireto_valor / 100 : d.indireto_valor,
      taxa_venda_padrao: d.taxa_venda_pct / 100,
      margem_padrao: d.margem_pct / 100,
      beads_por_grama_5mm: d.beads_por_grama_5mm,
      beads_por_grama_2_6mm: d.beads_por_grama_2_6mm,
      atualizado_em: new Date().toISOString(),
    })
    .eq("loja_id", loja.id);
  if (error) return { erro: error.message };
  // A divisão do lucro é da loja (vale para beads e 3D)
  const div = await (await createClient())
    .schema("core")
    .rpc("definir_divisao_lucro", { p_perc: d.divisao_lucro_pct / 100, p_loja_id: loja.id });
  if (div.error) return { erro: div.error.message };
  revalidatePath("/", "layout");
  return { ok: "Configurações salvas. Os preços sugeridos já foram recalculados." };
}

export async function salvarFormaPagamento(id: number | null, input: FormaPagamentoInput): Promise<{ erro?: string; ok?: string }> {
  await exigirLoja();
  const p = formaPagamentoSchema.safeParse(input);
  if (!p.success) return { erro: p.error.issues[0]?.message };
  const linha = { nome: p.data.nome, taxa_perc: p.data.taxa_pct / 100, taxa_fixa: p.data.taxa_fixa, ativo: p.data.ativo };
  const tb = (await createClient()).schema("core").from("forma_pagamento");
  const { error } = id ? await tb.update(linha).eq("id", id) : await tb.insert(linha);
  if (error) return { erro: error.code === "23505" ? "Já existe uma forma com esse nome." : error.message };
  revalidatePath("/configuracoes");
  return { ok: `${p.data.nome} salva.` };
}
