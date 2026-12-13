import Link from "next/link";
import { Timer } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { Card } from "@/components/ui/card";
import { ROTULO_STATUS, STATUS_LOTE } from "@/lib/schemas/beads";
import { formatNum } from "@/lib/format";
import { formatData, hojeISO } from "@/lib/datas";
import { LoteForm } from "./lote-form";

export default async function ProducaoPage({ searchParams }: PageProps<"/producao">) {
  const loja = await exigirLoja();
  const verTodos = (await searchParams).todos === "1";
  const beads = (await createClient()).schema("beads");
  const [lotes, produtos, cfg, encomendas] = await Promise.all([
    beads.from("v_lote_lista").select("*").order("data", { ascending: false }).order("lote_id", { ascending: false }).limit(verTodos ? 500 : 100),
    beads.from("v_produto_preco").select("produto_id, nome_produto").order("nome_produto"),
    beads.from("configuracao").select("perc_perda_padrao").eq("loja_id", loja.id).single(),
    beads.from("encomenda").select("id, cliente_nome").in("status", ["orcamento", "confirmada", "em_producao"]).order("id"),
  ]);
  const erro = lotes.error ?? produtos.error ?? cfg.error ?? encomendas.error;
  if (erro) throw erro;

  const colunas = STATUS_LOTE.filter((s) => s !== "cancelado" && (verTodos || s !== "pronto"));
  const porStatus = (s: string) => (lotes.data ?? []).filter((l) => l.status === s);
  const prontos = porStatus("pronto").slice(0, verTodos ? undefined : 5);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Produção</h1>

      <details className="rounded-xl border border-border bg-card p-4">
        <summary className="cursor-pointer font-medium text-primary">Novo lote</summary>
        <div className="pt-4">
          <LoteForm
            produtos={(produtos.data ?? []).map((p) => ({ id: p.produto_id!, nome: p.nome_produto! }))}
            encomendas={(encomendas.data ?? []).map((e) => ({ id: e.id, nome: `#${e.id} ${e.cliente_nome}` }))}
            valores={{ data: hojeISO(), qtd: 1 }}
            perdaPadraoPct={Math.round(Number(cfg.data?.perc_perda_padrao ?? 0) * 100)}
          />
        </div>
      </details>

      <div className="grid gap-4 md:grid-cols-4">
        {colunas
          .filter((s) => s !== "pronto")
          .map((s) => (
            <section key={s} className="flex flex-col gap-2">
              <h2 className="text-sm font-medium text-muted-foreground">
                {ROTULO_STATUS[s]} · {porStatus(s).length}
              </h2>
              {porStatus(s).map((l) => (
                <Link key={l.lote_id} href={`/producao/${l.lote_id}`}>
                  <Card className="flex flex-col gap-1 p-3 hover:border-primary">
                    <p className="font-medium">
                      {l.qtd}× {l.nome_produto}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      {formatData(l.data)} · {formatNum(Math.round(Number(l.minutos_total)))} min
                      {l.rodando && (
                        <span className="ml-1 inline-flex items-center gap-1 text-primary">
                          <Timer className="size-3" /> rodando
                        </span>
                      )}
                    </p>
                  </Card>
                </Link>
              ))}
            </section>
          ))}
      </div>

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-medium text-muted-foreground">Prontos recentes</h2>
        <ul className="divide-y divide-border rounded-xl border border-border bg-card">
          {prontos.map((l) => (
            <li key={l.lote_id}>
              <Link href={`/producao/${l.lote_id}`} className="flex justify-between gap-2 px-4 py-2 text-sm hover:text-primary">
                <span>
                  {l.qtd}× {l.nome_produto}
                </span>
                <span className="text-muted-foreground">
                  {formatData(l.concluido_em)} · {formatNum(Math.round(Number(l.minutos_total)))} min
                </span>
              </Link>
            </li>
          ))}
          {!prontos.length && <li className="px-4 py-3 text-sm text-muted-foreground">Nenhum lote pronto ainda.</li>}
        </ul>
        <Link href={verTodos ? "/producao" : "/producao?todos=1"} className="text-sm text-muted-foreground underline">
          {verTodos ? "Mostrar menos" : "Ver todos os lotes prontos"}
        </Link>
      </section>
    </div>
  );
}
