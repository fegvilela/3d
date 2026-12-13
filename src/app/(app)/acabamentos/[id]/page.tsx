import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { Card, CardTitle } from "@/components/ui/card";
import { LinkAnuncio } from "@/components/beads/link-anuncio";
import { BotaoExcluir } from "@/components/beads/botao-excluir";
import { AjusteForm } from "@/components/beads/ajuste-form";
import { formatBRL, formatNum } from "@/lib/format";
import { formatData, hojeISO } from "@/lib/datas";
import { AcabamentoForm } from "../acabamento-form";
import { CompraAcabamentoForm } from "../compra-form";
import { ajustarAcabamento, excluirMovimentoAcabamento } from "../actions";

export default async function AcabamentoPage({ params }: PageProps<"/acabamentos/[id]">) {
  await exigirLoja();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const beads = (await createClient()).schema("beads");
  const [acab, resumo, movs] = await Promise.all([
    beads.from("acabamento").select("*").eq("id", id).maybeSingle(),
    beads.from("v_acabamento_estoque").select("*").eq("acabamento_id", id).maybeSingle(),
    beads.from("movimento_acabamento").select("id, data, qtd, valor_pago, link_anuncio, origem").eq("acabamento_id", id).order("data", { ascending: false }).limit(30),
  ]);
  const erro = acab.error ?? resumo.error ?? movs.error;
  if (erro) throw erro;
  if (!acab.data || !resumo.data) notFound();
  const a = acab.data;

  return (
    <div className="flex flex-col gap-4">
      <Link href="/acabamentos" className="text-sm text-muted-foreground">← Acabamentos</Link>
      <h1 className="text-2xl font-semibold">{a.nome}</h1>

      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardTitle>Estoque</CardTitle>
          <p className={`text-2xl font-semibold ${resumo.data.estoque_baixo ? "text-accent" : ""}`}>
            {formatNum(resumo.data.estoque)} {a.unidade}
          </p>
          <p className="text-xs text-muted-foreground">mínimo {formatNum(a.estoque_minimo)}</p>
        </Card>
        <Card>
          <CardTitle>Custo unitário</CardTitle>
          <p className="text-2xl font-semibold">{formatBRL(a.custo_unitario)}</p>
          <LinkAnuncio href={a.link_anuncio} />
        </Card>
      </div>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Registrar compra</h2>
        <CompraAcabamentoForm acabamentoId={id} hoje={hojeISO()} link={a.link_anuncio ?? undefined} />
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Movimentos</h2>
        <ul className="divide-y divide-border text-sm">
          {movs.data?.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-2 py-2">
              <span>
                {formatData(m.data)} · {m.origem}
                {m.valor_pago != null && <> · {formatBRL(m.valor_pago)}</>}
                {m.link_anuncio && <> · <LinkAnuncio href={m.link_anuncio} /></>}
              </span>
              <span className="flex items-center gap-2">
                <span className={m.qtd < 0 ? "text-red-600" : "text-emerald-700"}>
                  {m.qtd > 0 ? "+" : ""}
                  {formatNum(m.qtd)}
                </span>
                {m.origem !== "lote" && <BotaoExcluir acao={excluirMovimentoAcabamento.bind(null, m.id)} rotulo="Excluir movimento" />}
              </span>
            </li>
          ))}
        </ul>
        {!movs.data?.length && <p className="text-sm text-muted-foreground">Nenhum movimento ainda.</p>}
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Ajustar estoque</h2>
        <AjusteForm acao={ajustarAcabamento.bind(null, id)} unidade={a.unidade} />
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Editar</h2>
        <AcabamentoForm
          id={id}
          valores={{
            nome: a.nome,
            unidade: a.unidade,
            custo_unitario: Number(a.custo_unitario),
            estoque_minimo: a.estoque_minimo,
            link_anuncio: a.link_anuncio ?? "",
          }}
        />
      </Card>
    </div>
  );
}
