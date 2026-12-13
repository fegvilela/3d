import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { Card, CardTitle } from "@/components/ui/card";
import { BarrasMes, rotuloMes } from "@/components/painel/barras-mes";
import { formatBRL, formatNum } from "@/lib/format";
import { formatData, hojeISO } from "@/lib/datas";

// Últimos 12 meses (inclui meses sem venda, com zero)
function ultimosMeses(n: number) {
  const [a, m] = hojeISO().split("-").map(Number);
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(Date.UTC(a, m - 1 - (n - 1 - i), 1));
    return d.toISOString().slice(0, 10);
  });
}

function Kpi({ t, v, s }: { t: string; v: string; s?: string }) {
  return (
    <Card>
      <CardTitle>{t}</CardTitle>
      <p className="text-2xl font-semibold">{v}</p>
      {s && <p className="text-xs text-muted-foreground">{s}</p>}
    </Card>
  );
}

export default async function PainelPage() {
  const loja = await exigirLoja();
  const beads = (await createClient()).schema("beads");
  const [meses, desempenho, cores, eventos, acerto, encomendas] = await Promise.all([
    beads.from("v_dashboard_mes").select("*").order("mes"),
    beads.from("v_produto_desempenho").select("*"),
    beads
      .from("v_cor_estoque")
      .select("cor_id, nome, hex, estoque_beads, estoque_minimo")
      .eq("estoque_baixo", true)
      .eq("ativo", true)
      .order("nome"),
    beads.from("v_evento_resultado").select("*").order("data", { ascending: false }).limit(6),
    beads.from("v_acerto_aberto").select("receita, lucro, lucro_quem_vende, lucro_quem_produz, custo_reembolso").maybeSingle(),
    beads
      .from("v_encomenda_resumo")
      .select("encomenda_id, cliente_nome, prazo, status")
      .in("status", ["confirmada", "em_producao", "pronta"])
      .order("prazo", { nullsFirst: false }),
  ]);
  const erro = meses.error ?? desempenho.error ?? cores.error ?? eventos.error ?? acerto.error ?? encomendas.error;
  if (erro) throw erro;

  const porMes = new Map((meses.data ?? []).map((m) => [m.mes!, m]));
  const serie = ultimosMeses(12).map((mes) => {
    const m = porMes.get(mes);
    return { mes, m };
  });
  const atual = serie.at(-1)!.m;
  const vendidos = (desempenho.data ?? []).filter((d) => Number(d.unidades) > 0);
  const maisVendidos = [...vendidos].sort((a, b) => Number(b.unidades) - Number(a.unidades)).slice(0, 5);
  const maisLucrativos = [...vendidos].sort((a, b) => Number(b.lucro_por_hora_real) - Number(a.lucro_por_hora_real)).slice(0, 5);
  const hoje = hojeISO();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Painel</h1>
        <p className="text-sm text-muted-foreground">{loja.nome} · mês atual</p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi t="Faturamento" v={formatBRL(atual?.faturamento ?? 0)} s={`${atual?.itens ?? 0} peças vendidas`} />
        <Kpi t="Lucro líquido" v={formatBRL(atual?.lucro_liquido ?? 0)} s={`feiras: −${formatBRL(atual?.custo_feiras ?? 0)}`} />
        <Kpi
          t="Lucro por hora"
          v={atual?.lucro_por_hora != null ? formatBRL(atual.lucro_por_hora) : "—"}
          s={`${formatNum(atual?.horas_producao ?? 0)} h de produção`}
        />
        <Kpi
          t="Acerto em aberto"
          v={formatBRL(acerto.data?.lucro ?? 0)}
          s={`custo a devolver ${formatBRL(acerto.data?.custo_reembolso ?? 0)}`}
        />
      </div>

      <Card>
        <h2 className="mb-3 font-semibold">Faturamento por mês</h2>
        <BarrasMes
          titulo="Faturamento por mês, últimos 12 meses"
          dados={serie.map(({ mes, m }) => ({
            mes,
            valor: Number(m?.faturamento ?? 0),
            detalhe: `faturou ${formatBRL(m?.faturamento ?? 0)} · lucro ${formatBRL(m?.lucro_liquido ?? 0)}`,
          }))}
        />
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer text-primary">Ver tabela</summary>
          <div className="overflow-x-auto">
            <table className="mt-2 w-full min-w-[480px]">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="py-1 font-medium">Mês</th>
                  <th className="py-1 text-right font-medium">Faturamento</th>
                  <th className="py-1 text-right font-medium">Lucro líquido</th>
                  <th className="py-1 text-right font-medium">Horas</th>
                  <th className="py-1 text-right font-medium">Lucro/h</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {serie
                  .filter(({ m }) => m)
                  .reverse()
                  .map(({ mes, m }) => (
                    <tr key={mes}>
                      <td className="py-1">{rotuloMes(mes)}</td>
                      <td className="py-1 text-right">{formatBRL(m!.faturamento)}</td>
                      <td className="py-1 text-right">{formatBRL(m!.lucro_liquido)}</td>
                      <td className="py-1 text-right">{formatNum(m!.horas_producao)}</td>
                      <td className="py-1 text-right">{m!.lucro_por_hora != null ? formatBRL(m!.lucro_por_hora) : "—"}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </details>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-2 font-semibold">Mais vendidos</h2>
          <ol className="flex flex-col gap-1 text-sm">
            {maisVendidos.map((p) => (
              <li key={p.produto_id} className="flex justify-between">
                <span>{p.nome_produto}</span>
                <span>
                  {p.unidades} un · {formatBRL(p.receita)}
                </span>
              </li>
            ))}
            {!maisVendidos.length && <li className="text-muted-foreground">Nenhuma venda ainda.</li>}
          </ol>
        </Card>
        <Card>
          <h2 className="mb-2 font-semibold">Mais lucrativos por hora</h2>
          <ol className="flex flex-col gap-1 text-sm">
            {maisLucrativos.map((p) => (
              <li key={p.produto_id} className="flex justify-between">
                <span>{p.nome_produto}</span>
                <span>
                  {formatBRL(p.lucro_por_hora_real)}/h · {formatBRL(p.lucro_medio_un)}/un
                </span>
              </li>
            ))}
            {!maisLucrativos.length && <li className="text-muted-foreground">Nenhuma venda ainda.</li>}
          </ol>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-2 flex items-center gap-2 font-semibold">
            {!!cores.data?.length && <AlertTriangle className="size-4 text-accent" aria-hidden />}
            Cores com estoque baixo
          </h2>
          <ul className="flex flex-col gap-1 text-sm">
            {cores.data?.map((c) => (
              <li key={c.cor_id} className="flex items-center justify-between">
                <Link href={`/cores/${c.cor_id}`} className="flex items-center gap-2">
                  <span className="size-3 rounded-full border border-border" style={{ background: c.hex ?? undefined }} />
                  {c.nome}
                </Link>
                <span>
                  {formatNum(c.estoque_beads)} <span className="text-muted-foreground">/ mín. {formatNum(c.estoque_minimo)}</span>
                </span>
              </li>
            ))}
            {!cores.data?.length && <li className="text-muted-foreground">Tudo acima do mínimo.</li>}
          </ul>
        </Card>
        <Card>
          <h2 className="mb-2 font-semibold">Encomendas em andamento</h2>
          <ul className="flex flex-col gap-1 text-sm">
            {encomendas.data?.map((e) => (
              <li key={e.encomenda_id}>
                <Link href={`/encomendas/${e.encomenda_id}`} className="flex justify-between">
                  <span>{e.cliente_nome}</span>
                  <span className={e.prazo && e.prazo < hoje ? "font-medium text-red-600" : "text-muted-foreground"}>
                    {e.prazo ? `prazo ${formatData(e.prazo)}${e.prazo < hoje ? " (atrasada)" : ""}` : "sem prazo"}
                  </span>
                </Link>
              </li>
            ))}
            {!encomendas.data?.length && <li className="text-muted-foreground">Nenhuma em andamento.</li>}
          </ul>
        </Card>
      </div>

      <Card className="overflow-x-auto p-0">
        <h2 className="px-4 pt-4 font-semibold">Resultado das últimas feiras</h2>
        <table className="w-full min-w-[480px] text-sm">
          <thead className="text-left text-muted-foreground">
            <tr>
              <th className="px-4 py-2 font-medium">Feira</th>
              <th className="px-2 py-2 text-right font-medium">Vendidas/levadas</th>
              <th className="px-2 py-2 text-right font-medium">Faturamento</th>
              <th className="px-4 py-2 text-right font-medium">Resultado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {eventos.data?.map((e) => (
              <tr key={e.evento_id}>
                <td className="px-4 py-2">
                  <Link href={`/feiras/${e.evento_id}`} className="text-primary">
                    {e.nome}
                  </Link>
                  <span className="block text-xs text-muted-foreground">{formatData(e.data)}</span>
                </td>
                <td className="px-2 py-2 text-right">
                  {e.itens_vendidos}/{e.itens_levados}
                </td>
                <td className="px-2 py-2 text-right">{formatBRL(e.faturamento)}</td>
                <td className="px-4 py-2 text-right font-medium">{formatBRL(e.resultado)}</td>
              </tr>
            ))}
            {!eventos.data?.length && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-muted-foreground">
                  Nenhuma feira ainda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
