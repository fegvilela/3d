import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { Card, CardTitle } from "@/components/ui/card";
import { AcaoBotao } from "@/components/beads/acao-botao";
import { formatBRL, formatPct } from "@/lib/format";
import { formatData, formatDataHora } from "@/lib/datas";
import { ROTULO_CANAL } from "@/lib/schemas/beads";
import { FecharForm } from "./fechar-form";
import { desfazerAcerto } from "./actions";

export default async function AcertosPage() {
  const loja = await exigirLoja();
  const beads = (await createClient()).schema("beads");
  const [aberto, historico, vendas, cfg] = await Promise.all([
    beads.from("v_acerto_aberto").select("*").maybeSingle(),
    beads.from("v_acerto_historico").select("*").order("data", { ascending: false }).order("acerto_id", { ascending: false }),
    beads.from("v_venda_lista").select("*").is("acerto_id", null).order("data", { ascending: false }),
    beads.from("configuracao").select("divisao_lucro_perc").eq("loja_id", loja.id).single(),
  ]);
  const erro = aberto.error ?? historico.error ?? vendas.error ?? cfg.error;
  if (erro) throw erro;
  const a = aberto.data;
  const div = Number(cfg.data?.divisao_lucro_perc ?? 0.5);

  const linha = (rotulo: string, valor: string, forte = false) => (
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{rotulo}</dt>
      <dd className={forte ? "font-semibold" : ""}>{valor}</dd>
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Acertos</h1>

      <Card className="flex flex-col gap-3 p-4">
        <CardTitle>Acerto em aberto</CardTitle>
        <dl className="flex flex-col gap-1 text-sm">
          {linha("Vendas", String(a?.vendas ?? 0))}
          {linha("Faturamento", formatBRL(a?.receita ?? 0))}
          {linha("Taxas de pagamento", formatBRL(a?.taxas ?? 0))}
          {linha("Custo de produção (volta para quem produz)", formatBRL(a?.custo_reembolso ?? 0))}
          {linha("Lucro", formatBRL(a?.lucro ?? 0))}
          {linha(`Lucro de quem vende (${formatPct(div)})`, formatBRL(a?.lucro_quem_vende ?? 0), true)}
          {linha(`Lucro de quem produz (${formatPct(1 - div)})`, formatBRL(a?.lucro_quem_produz ?? 0), true)}
          {linha(
            "Quem produz recebe no total (custo + lucro)",
            formatBRL(Number(a?.custo_reembolso ?? 0) + Number(a?.lucro_quem_produz ?? 0)),
            true,
          )}
        </dl>
        <FecharForm disabled={!a?.vendas} />
      </Card>

      {!!vendas.data?.length && (
        <details className="rounded-xl border border-border bg-card p-4">
          <summary className="cursor-pointer font-medium text-primary">Vendas deste acerto ({vendas.data.length})</summary>
          <ul className="mt-2 divide-y divide-border text-sm">
            {vendas.data.map((v) => (
              <li key={v.venda_id} className="flex justify-between gap-2 py-2">
                <span>
                  {v.qtd}× {v.nome_produto}
                  <span className="block text-xs text-muted-foreground">
                    {formatDataHora(v.data)} · {ROTULO_CANAL[v.canal!]}
                  </span>
                </span>
                <span className="text-right">
                  {formatBRL(v.receita)}
                  <span className="block text-xs text-muted-foreground">lucro {formatBRL(v.lucro)}</span>
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}

      <section className="flex flex-col gap-2">
        <h2 className="font-semibold">Histórico</h2>
        {historico.data?.map((h) => (
          <Card key={h.acerto_id} className="flex flex-col gap-2 p-4 text-sm">
            <p className="flex justify-between font-medium">
              {formatData(h.data)}
              <span>{formatBRL(h.receita)}</span>
            </p>
            <p className="text-muted-foreground">
              {h.vendas} vendas · custo {formatBRL(h.custo_reembolso)} · lucro {formatBRL(h.lucro)} (vende{" "}
              {formatBRL(h.lucro_quem_vende)} / produz {formatBRL(h.lucro_quem_produz)})
              {h.observacoes && ` · ${h.observacoes}`}
            </p>
            <AcaoBotao variant="ghost" size="sm" acao={desfazerAcerto.bind(null, h.acerto_id!)}>
              Desfazer este acerto
            </AcaoBotao>
          </Card>
        ))}
        {!historico.data?.length && <p className="text-sm text-muted-foreground">Nenhum acerto ainda.</p>}
      </section>
    </div>
  );
}
