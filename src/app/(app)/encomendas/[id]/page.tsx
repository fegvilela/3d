import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { Card, CardTitle } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { AcaoBotao } from "@/components/beads/acao-botao";
import { BotaoExcluir } from "@/components/beads/botao-excluir";
import { ROTULO_STATUS, ROTULO_STATUS_ENCOMENDA, STATUS_ENCOMENDA } from "@/lib/schemas/beads";
import { formatBRL } from "@/lib/format";
import { formatData } from "@/lib/datas";
import { cn } from "@/lib/utils";
import { EncomendaForm } from "../encomenda-form";
import { EntregarForm } from "./entregar-form";
import { CopiarTexto } from "./copiar-texto";
import { criarLotes, excluirEncomenda, mudarStatusEncomenda } from "../actions";

export default async function EncomendaPage({ params }: PageProps<"/encomendas/[id]">) {
  await exigirLoja();
  const id = Number((await params).id);
  const supabase = await createClient();
  const beads = supabase.schema("beads");
  const [resumo, itens, lotes, produtos, formas, vendas] = await Promise.all([
    beads.from("v_encomenda_resumo").select("*").eq("encomenda_id", id).maybeSingle(),
    beads.from("encomenda_item").select("id, produto_id, descricao, qtd, preco_unit").eq("encomenda_id", id).order("id"),
    beads.from("v_lote_lista").select("lote_id, nome_produto, qtd, status").eq("encomenda_id", id).order("lote_id"),
    beads.from("v_produto_preco").select("produto_id, nome_produto, preco_praticado, preco_sugerido").order("nome_produto"),
    supabase.schema("core").from("forma_pagamento").select("id, nome").eq("ativo", true).order("id"),
    beads.from("v_venda_lista").select("venda_id").eq("encomenda_id", id),
  ]);
  const erro = resumo.error ?? itens.error ?? lotes.error ?? produtos.error ?? formas.error ?? vendas.error;
  if (erro) throw erro;
  const e = resumo.data;
  if (!e) notFound();
  const nomes = new Map((produtos.data ?? []).map((p) => [p.produto_id!, p.nome_produto!]));
  const nomeItem = (i: { produto_id: number | null; descricao: string | null }) =>
    [i.produto_id ? nomes.get(i.produto_id) : null, i.descricao].filter(Boolean).join(" · ");
  const entregue = e.status === "entregue";
  const temItemComProduto = (itens.data ?? []).some((i) => i.produto_id);

  const texto = [
    `Olá, ${e.cliente_nome}! Segue o resumo da sua encomenda na Magia em Bits:`,
    ...(itens.data ?? []).map((i) => `• ${i.qtd}× ${nomeItem(i)}: ${formatBRL(i.qtd * Number(i.preco_unit))}`),
    `Total: ${formatBRL(e.total_itens)}`,
    Number(e.sinal_pago) > 0 ? `Sinal pago: ${formatBRL(e.sinal_pago)} · Falta: ${formatBRL(e.saldo)}` : null,
    e.prazo ? `Previsão de entrega: ${formatData(e.prazo)}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link href="/encomendas" className="text-sm text-muted-foreground">
          ← Encomendas
        </Link>
        <h1 className="text-2xl font-semibold">{e.cliente_nome}</h1>
        <p className="text-sm text-muted-foreground">
          {e.contato && `${e.contato} · `}pedido em {formatData(e.data_pedido)}
          {e.prazo && ` · prazo ${formatData(e.prazo)}`}
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Status">
        {STATUS_ENCOMENDA.map((s) =>
          s === e.status ? (
            <span key={s} className="rounded-full bg-primary px-3 py-1 text-sm text-primary-foreground">
              {ROTULO_STATUS_ENCOMENDA[s]}
            </span>
          ) : entregue || s === "entregue" ? (
            <span key={s} className="rounded-full border border-border px-3 py-1 text-sm text-muted-foreground opacity-50">
              {ROTULO_STATUS_ENCOMENDA[s]}
            </span>
          ) : (
            <form
              key={s}
              action={async () => {
                "use server";
                await mudarStatusEncomenda(id, s);
              }}
            >
              <button className="rounded-full border border-border px-3 py-1 text-sm hover:border-primary">{ROTULO_STATUS_ENCOMENDA[s]}</button>
            </form>
          ),
        )}
      </div>

      <Card className="p-4">
        <CardTitle>Itens</CardTitle>
        <ul className="mt-2 divide-y divide-border text-sm">
          {itens.data?.map((i) => (
            <li key={i.id} className="flex justify-between py-2">
              <span>
                {i.qtd}× {nomeItem(i)}
              </span>
              {formatBRL(i.qtd * Number(i.preco_unit))}
            </li>
          ))}
        </ul>
        <dl className="mt-2 flex flex-col gap-1 border-t border-border pt-2 text-sm">
          <div className="flex justify-between font-semibold">
            <dt>Total</dt>
            <dd>{formatBRL(e.total_itens)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Sinal pago</dt>
            <dd>{formatBRL(e.sinal_pago)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Falta receber</dt>
            <dd>{formatBRL(e.saldo)}</dd>
          </div>
        </dl>
      </Card>

      <Card className="flex flex-col gap-2 p-4">
        <CardTitle>Produção</CardTitle>
        <p className="text-sm text-muted-foreground">
          {e.pecas_prontas} de {e.pecas} peças prontas.
        </p>
        <ul className="text-sm">
          {lotes.data?.map((l) => (
            <li key={l.lote_id}>
              <Link href={`/producao/${l.lote_id}`} className="text-primary">
                Lote #{l.lote_id}: {l.qtd}× {l.nome_produto} · {ROTULO_STATUS[l.status!]}
              </Link>
            </li>
          ))}
        </ul>
        {!entregue && temItemComProduto && (
          <AcaoBotao variant="outline" acao={criarLotes.bind(null, id)}>
            Criar lotes de produção
          </AcaoBotao>
        )}
      </Card>

      {entregue && (
        <Alert tipo="ok">Encomenda entregue: {vendas.data?.length ?? 0} venda(s) registrada(s) no canal encomenda.</Alert>
      )}

      {!entregue && e.status !== "cancelada" && (
        <Card className="p-4">
          <CardTitle>Entregar</CardTitle>
          <p className="mb-2 mt-1 text-sm text-muted-foreground">
            Registra uma venda (canal encomenda) para cada item com produto e baixa o estoque desses produtos. Itens personalizados
            não viram venda.
          </p>
          <EntregarForm id={id} formas={formas.data ?? []} />
        </Card>
      )}

      <Card className="p-4">
        <CardTitle>Texto para WhatsApp</CardTitle>
        <div className="mt-2">
          <CopiarTexto texto={texto} />
        </div>
      </Card>

      {!entregue && (
        <details className="rounded-xl border border-border bg-card p-4">
          <summary className="cursor-pointer font-medium text-primary">Editar encomenda</summary>
          <div className="pt-4">
            <EncomendaForm
              id={id}
              produtos={(produtos.data ?? []).map((p) => ({
                id: p.produto_id!,
                nome: p.nome_produto!,
                preco: Number(p.preco_praticado ?? p.preco_sugerido ?? 0),
              }))}
              valores={{
                cliente_nome: e.cliente_nome!,
                contato: e.contato ?? "",
                data_pedido: e.data_pedido!,
                prazo: e.prazo ?? "",
                sinal_pago: Number(e.sinal_pago),
                observacoes: e.observacoes ?? "",
                itens: (itens.data ?? []).map((i) => ({
                  produto_id: i.produto_id ?? undefined,
                  descricao: i.descricao ?? "",
                  qtd: i.qtd,
                  preco_unit: Number(i.preco_unit),
                })),
              }}
            />
          </div>
        </details>
      )}

      {!vendas.data?.length && (
        <div className={cn("flex items-center gap-2 text-sm text-muted-foreground")}>
          Excluir encomenda <BotaoExcluir acao={excluirEncomenda.bind(null, id)} rotulo="Excluir encomenda" />
        </div>
      )}
    </div>
  );
}
