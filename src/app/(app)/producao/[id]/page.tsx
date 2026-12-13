import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { Card, CardTitle } from "@/components/ui/card";
import { Swatch } from "@/components/beads/swatch";
import { AcaoBotao } from "@/components/beads/acao-botao";
import { BotaoExcluir } from "@/components/beads/botao-excluir";
import { ETAPAS, ROTULO_ETAPA, ROTULO_STATUS } from "@/lib/schemas/beads";
import { formatBRL, formatNum, formatPct } from "@/lib/format";
import { formatData, formatDataHora } from "@/lib/datas";
import { cn } from "@/lib/utils";
import { Cronometro } from "../cronometro";
import { TempoForm } from "../tempo-form";
import { LoteForm } from "../lote-form";
import { concluirLote, excluirLote, excluirTempo, mudarStatus, reabrirLote } from "../actions";

const FLUXO = ["planejado", "montando", "passando_ferro", "acabamento"] as const;

export default async function LotePage({ params }: PageProps<"/producao/[id]">) {
  const loja = await exigirLoja();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const beads = (await createClient()).schema("beads");
  const [lote, custo, tempos, nec, cfg] = await Promise.all([
    beads.from("v_lote_lista").select("*").eq("lote_id", id).maybeSingle(),
    beads.from("v_lote_custo").select("*").eq("lote_id", id).maybeSingle(),
    beads.from("lote_tempo").select("id, etapa, inicio, fim, minutos, minutos_manual").eq("lote_id", id).order("id", { ascending: false }),
    beads.from("v_lote_necessidade").select("*").eq("lote_id", id).order("necessario", { ascending: false }),
    beads.from("configuracao").select("perc_perda_padrao").eq("loja_id", loja.id).single(),
  ]);
  const erro = lote.error ?? custo.error ?? tempos.error ?? nec.error ?? cfg.error;
  if (erro) throw erro;
  const l = lote.data;
  const c = custo.data;
  if (!l || !c) notFound();

  const pronto = l.status === "pronto";
  const cancelado = l.status === "cancelado";
  const rodando = (tempos.data ?? []).find((t) => t.inicio && !t.fim && t.minutos_manual == null);
  const faltando = (nec.data ?? []).filter((n) => !n.suficiente);
  const porEtapa = ETAPAS.map((e) => ({
    etapa: e,
    min: (tempos.data ?? []).filter((t) => t.etapa === e).reduce((s, t) => s + Number(t.minutos ?? 0), 0),
  }));

  return (
    <div className="flex flex-col gap-4">
      <Link href="/producao" className="text-sm text-muted-foreground">← Produção</Link>
      <div>
        <h1 className="text-2xl font-semibold">
          {l.qtd}× {l.nome_produto}
        </h1>
        <p className="text-sm text-muted-foreground">
          Lote #{id} · {formatData(l.data)} · <strong>{ROTULO_STATUS[l.status!]}</strong>
          {l.concluido_em && ` em ${formatData(l.concluido_em)}`}
        </p>
      </div>

      {!pronto && !cancelado && (
        <div className="flex flex-wrap gap-2">
          {FLUXO.map((s) => (
            <form key={s} action={async () => { "use server"; await mudarStatus(id, s); }}>
              <button
                className={cn(
                  "rounded-full border px-3 py-1 text-sm",
                  l.status === s ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card",
                )}
              >
                {ROTULO_STATUS[s]}
              </button>
            </form>
          ))}
        </div>
      )}

      {!pronto && !cancelado && (
        <Card className="flex flex-col gap-3">
          <h2 className="font-semibold">Cronômetro</h2>
          <Cronometro loteId={id} rodando={rodando ? { etapa: rodando.etapa, inicio: rodando.inicio! } : null} />
        </Card>
      )}

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Tempo gasto · {formatNum(Math.round(Number(c.minutos_total)))} min ({formatNum(Math.round(Number(c.minutos_un) * 10) / 10)} min/un)</h2>
        <div className="grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
          {porEtapa.map((e) => (
            <div key={e.etapa} className="rounded-lg bg-muted px-3 py-2">
              <p className="text-muted-foreground">{ROTULO_ETAPA[e.etapa]}</p>
              <p className="font-semibold">{formatNum(Math.round(e.min))} min</p>
            </div>
          ))}
        </div>
        {!cancelado && <TempoForm loteId={id} />}
        <ul className="divide-y divide-border text-sm">
          {tempos.data?.map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-2 py-1.5">
              <span>
                {ROTULO_ETAPA[t.etapa]} · {t.minutos_manual != null ? "manual" : formatDataHora(t.inicio)}
              </span>
              <span className="flex items-center gap-2">
                {t.minutos != null ? `${formatNum(Math.round(Number(t.minutos) * 10) / 10)} min` : "rodando…"}
                <BotaoExcluir acao={excluirTempo.bind(null, id, t.id)} rotulo="Excluir tempo" />
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Beads deste lote (perda {formatPct(c.perc_perda)})</h2>
        {!pronto && faltando.length > 0 && (
          <p className="flex items-center gap-2 rounded-lg bg-accent/10 px-3 py-2 text-sm text-accent">
            <AlertTriangle className="size-4" /> Falta estoque de {faltando.map((f) => f.cor).join(", ")}.
          </p>
        )}
        <ul className="divide-y divide-border text-sm">
          {nec.data?.map((n) => (
            <li key={n.cor_id} className="flex items-center justify-between gap-2 py-1.5">
              <span className="flex items-center gap-2">
                <Swatch hex={n.hex} className="size-4" /> {n.cor}
              </span>
              <span className={cn(!pronto && !n.suficiente && "text-accent")}>
                {formatNum(n.necessario)} {!pronto && <span className="text-muted-foreground">/ {formatNum(n.estoque)} em estoque</span>}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <Card>
          <CardTitle>Custo do lote</CardTitle>
          <p className="text-2xl font-semibold">{formatBRL(c.custo_total_lote)}</p>
        </Card>
        <Card>
          <CardTitle>Custo por unidade</CardTitle>
          <p className="text-2xl font-semibold">{formatBRL(Number(c.custo_total_lote) / Number(c.qtd))}</p>
        </Card>
        <Card>
          <CardTitle>Beads consumidos</CardTitle>
          <p className="text-2xl font-semibold">{formatNum(c.beads_consumidos)}</p>
          <p className="text-xs text-muted-foreground">{formatNum(c.beads_previstos)} sem perda</p>
        </Card>
      </div>

      {!pronto && !cancelado && (
        <AcaoBotao acao={concluirLote.bind(null, id)} size="lg" pendenteTexto="Concluindo…">
          Concluir lote (baixa estoque e soma {l.qtd} ao estoque de produtos)
        </AcaoBotao>
      )}
      {pronto && (
        <AcaoBotao acao={reabrirLote.bind(null, id)} variant="outline" pendenteTexto="Reabrindo…">
          Reabrir lote (desfaz as baixas)
        </AcaoBotao>
      )}

      {!pronto && (
        <details className="rounded-xl border border-border bg-card p-4">
          <summary className="cursor-pointer font-medium">Editar lote</summary>
          <div className="flex flex-col gap-4 pt-4">
            <LoteForm
              id={id}
              produtos={[{ id: l.produto_id!, nome: l.nome_produto! }]}
              perdaPadraoPct={Math.round(Number(cfg.data?.perc_perda_padrao ?? 0) * 100)}
              valores={{
                produto_id: l.produto_id!,
                qtd: l.qtd!,
                data: l.data!,
                perc_perda_pct: l.perc_perda != null ? Number(l.perc_perda) * 100 : undefined,
                encomenda_id: l.encomenda_id ?? undefined,
                observacoes: l.observacoes ?? "",
              }}
            />
            <div className="flex gap-2">
              {!cancelado ? (
                <AcaoBotao acao={mudarStatus.bind(null, id, "cancelado")} variant="ghost">Cancelar lote</AcaoBotao>
              ) : (
                <AcaoBotao acao={mudarStatus.bind(null, id, "planejado")} variant="ghost">Reativar lote</AcaoBotao>
              )}
              <AcaoBotao acao={excluirLote.bind(null, id)} variant="destructive">Excluir lote</AcaoBotao>
            </div>
          </div>
        </details>
      )}
    </div>
  );
}
