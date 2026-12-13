import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { urlsAssinadas } from "@/lib/fotos";
import { BotaoExcluir } from "@/components/beads/botao-excluir";
import { ROTULO_CANAL } from "@/lib/schemas/beads";
import { formatBRL } from "@/lib/format";
import { formatDataHora, hojeISO } from "@/lib/datas";
import { VendaRapida, type ProdutoVenda } from "./venda-rapida";
import { excluirVenda } from "./actions";

export default async function VenderPage({ searchParams }: PageProps<"/vender">) {
  await exigirLoja();
  const sp = await searchParams;
  const supabase = await createClient();
  const beads = supabase.schema("beads");
  const [precos, estoque, produtos, formas, eventos, vendas] = await Promise.all([
    beads.from("v_produto_preco").select("produto_id, nome_produto, preco_praticado, preco_sugerido").order("nome_produto"),
    beads.from("v_produto_estoque").select("produto_id, estoque"),
    beads.from("produto").select("id, foto_path, ativo, modelo_variacao(modelo(foto_path))"),
    supabase.schema("core").from("forma_pagamento").select("id, nome").eq("ativo", true).order("id"),
    supabase.schema("core").from("evento").select("id, nome, data").eq("encerrado", false).order("data", { ascending: false }),
    beads.from("v_venda_lista").select("*").order("data", { ascending: false }).limit(30),
  ]);
  const erro = precos.error ?? estoque.error ?? produtos.error ?? formas.error ?? eventos.error ?? vendas.error;
  if (erro) throw erro;

  const est = new Map((estoque.data ?? []).map((e) => [e.produto_id, Number(e.estoque)]));
  const info = new Map((produtos.data ?? []).map((p) => [p.id, { ativo: p.ativo, foto: p.foto_path ?? p.modelo_variacao?.modelo?.foto_path ?? null }]));
  const fotos = await urlsAssinadas([...info.values()].map((i) => i.foto));
  const lista: ProdutoVenda[] = (precos.data ?? [])
    .filter((p) => info.get(p.produto_id!)?.ativo)
    .map((p) => {
      const f = info.get(p.produto_id!)?.foto;
      return {
        id: p.produto_id!,
        nome: p.nome_produto!,
        foto: (f && fotos.get(f)) || undefined,
        preco: p.preco_praticado != null ? Number(p.preco_praticado) : Number(p.preco_sugerido),
        estoque: est.get(p.produto_id) ?? 0,
      };
    })
    .sort((a, b) => Number(b.estoque > 0) - Number(a.estoque > 0));

  const hoje = hojeISO();
  const eventoQuery = typeof sp.evento === "string" ? Number(sp.evento) : undefined;
  const eventoPadrao = eventoQuery ?? eventos.data?.find((e) => e.data === hoje)?.id;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Vender</h1>
      <VendaRapida produtos={lista} formas={formas.data ?? []} eventos={eventos.data ?? []} eventoPadrao={eventoPadrao} />

      <h2 className="mt-4 font-semibold">Últimas vendas</h2>
      <ul className="divide-y divide-border rounded-xl border border-border bg-card text-sm">
        {vendas.data?.map((v) => (
          <li key={v.venda_id} className="flex items-center justify-between gap-2 px-4 py-2">
            <span>
              {v.qtd}× {v.nome_produto}
              <span className="block text-xs text-muted-foreground">
                {formatDataHora(v.data)} · {ROTULO_CANAL[v.canal!]} · {v.forma_pagamento ?? "—"}
                {v.acerto_id && " · acertada"}
              </span>
            </span>
            <span className="flex items-center gap-2">
              {formatBRL(v.receita)}
              {!v.acerto_id && <BotaoExcluir acao={excluirVenda.bind(null, v.venda_id!)} rotulo="Excluir venda" />}
            </span>
          </li>
        ))}
        {!vendas.data?.length && <li className="px-4 py-3 text-muted-foreground">Nenhuma venda ainda.</li>}
      </ul>
    </div>
  );
}
