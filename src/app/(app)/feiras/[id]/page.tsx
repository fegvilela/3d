import Link from "next/link";
import { notFound } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { Card, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { AcaoBotao } from "@/components/beads/acao-botao";
import { BotaoExcluir } from "@/components/beads/botao-excluir";
import { formatBRL, formatPct } from "@/lib/format";
import { formatData, formatDataHora } from "@/lib/datas";
import { EventoForm } from "../evento-form";
import { ItensEditor } from "./itens-editor";
import { alternarEncerrado, excluirEvento } from "../actions";

export default async function FeiraPage({ params }: PageProps<"/feiras/[id]">) {
  await exigirLoja();
  const id = Number((await params).id);
  const supabase = await createClient();
  const beads = supabase.schema("beads");
  const [evento, resultado, itens, estoque, vendas] = await Promise.all([
    supabase.schema("core").from("evento").select("*").eq("id", id).maybeSingle(),
    beads.from("v_evento_resultado").select("*").eq("evento_id", id).maybeSingle(),
    beads.from("evento_item").select("produto_id, qtd_levada").eq("evento_id", id),
    beads.from("v_produto_estoque").select("produto_id, nome_produto, estoque").order("nome_produto"),
    beads.from("v_venda_lista").select("*").eq("evento_id", id).order("data", { ascending: false }),
  ]);
  const erro = evento.error ?? resultado.error ?? itens.error ?? estoque.error ?? vendas.error;
  if (erro) throw erro;
  const e = evento.data;
  if (!e) notFound();
  const r = resultado.data;

  const levado = new Map((itens.data ?? []).map((i) => [i.produto_id, i.qtd_levada]));
  const vendidos = new Map<number, number>();
  for (const v of vendas.data ?? []) {
    vendidos.set(v.produto_id!, (vendidos.get(v.produto_id!) ?? 0) + (v.qtd ?? 0));
  }
  const linhas = (estoque.data ?? [])
    .map((p) => ({
      produto_id: p.produto_id!,
      nome: p.nome_produto!,
      estoque: Number(p.estoque),
      vendidos: vendidos.get(p.produto_id!) ?? 0,
      qtd_levada: levado.get(p.produto_id!) ?? 0,
    }))
    .filter((l) => l.estoque > 0 || l.qtd_levada > 0 || l.vendidos > 0);

  const linha = (rotulo: string, valor: string, forte = false) => (
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{rotulo}</dt>
      <dd className={forte ? "font-semibold" : ""}>{valor}</dd>
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Link href="/feiras" className="text-sm text-muted-foreground">
            ← Feiras
          </Link>
          <h1 className="text-2xl font-semibold">{e.nome}</h1>
          <p className="text-sm text-muted-foreground">
            {formatData(e.data)}
            {e.local && ` · ${e.local}`} · {e.encerrado ? "encerrada" : "aberta"}
          </p>
        </div>
        {!e.encerrado && (
          <Link href={`/vender?evento=${e.id}`} className={buttonVariants()}>
            <ShoppingCart className="size-4" /> Vender nesta feira
          </Link>
        )}
      </div>

      <Card className="p-4">
        <CardTitle>Resultado</CardTitle>
        <dl className="mt-3 flex flex-col gap-1 text-sm">
          {linha("Peças levadas", String(r?.itens_levados ?? 0))}
          {linha("Peças vendidas", String(r?.itens_vendidos ?? 0))}
          {linha("Voltaram", String(r?.itens_voltaram ?? 0))}
          {linha("Faturamento", formatBRL(r?.faturamento ?? 0))}
          {linha("Lucro das vendas (já sem custo e taxas de pagamento)", formatBRL(r?.lucro_vendas ?? 0))}
          {linha(
            `Custo da feira (fixa ${formatBRL(e.taxa_fixa)} + ${formatPct(e.taxa_perc)} das vendas + outros ${formatBRL(e.outros_custos)})`,
            formatBRL(r?.custo_evento ?? 0),
          )}
          {linha("Resultado da feira", formatBRL(r?.resultado ?? 0), true)}
        </dl>
      </Card>

      <section className="flex flex-col gap-2">
        <h2 className="font-semibold">O que foi levado</h2>
        <p className="text-sm text-muted-foreground">
          Só registra a quantidade levada, para comparar com o que vendeu. O estoque só baixa nas vendas.
        </p>
        {linhas.length ? <ItensEditor eventoId={e.id} linhas={linhas} /> : <p className="text-sm text-muted-foreground">Nenhum produto em estoque.</p>}
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-semibold">Vendas desta feira</h2>
        <ul className="divide-y divide-border rounded-xl border border-border bg-card text-sm">
          {vendas.data?.map((v) => (
            <li key={v.venda_id} className="flex justify-between gap-2 px-4 py-2">
              <span>
                {v.qtd}× {v.nome_produto}
                <span className="block text-xs text-muted-foreground">
                  {formatDataHora(v.data)} · {v.forma_pagamento ?? "—"}
                </span>
              </span>
              {formatBRL(v.receita)}
            </li>
          ))}
          {!vendas.data?.length && <li className="px-4 py-3 text-muted-foreground">Nenhuma venda ainda.</li>}
        </ul>
      </section>

      <details className="rounded-xl border border-border bg-card p-4">
        <summary className="cursor-pointer font-medium text-primary">Editar feira</summary>
        <div className="pt-4">
          <EventoForm
            id={e.id}
            valores={{
              nome: e.nome,
              data: e.data,
              local: e.local ?? "",
              taxa_fixa: Number(e.taxa_fixa),
              taxa_pct: Math.round(Number(e.taxa_perc) * 10000) / 100,
              outros_custos: Number(e.outros_custos),
              observacoes: e.observacoes ?? "",
            }}
          />
        </div>
      </details>

      <div className="flex flex-wrap items-center gap-3">
        <AcaoBotao variant="outline" acao={alternarEncerrado.bind(null, e.id, !e.encerrado)}>
          {e.encerrado ? "Reabrir feira" : "Encerrar feira"}
        </AcaoBotao>
        {!vendas.data?.length && <BotaoExcluir acao={excluirEvento.bind(null, e.id)} rotulo="Excluir feira" />}
      </div>
    </div>
  );
}
