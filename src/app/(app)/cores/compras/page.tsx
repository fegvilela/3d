import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { Card } from "@/components/ui/card";
import { LinkAnuncio } from "@/components/beads/link-anuncio";
import { BotaoExcluir } from "@/components/beads/botao-excluir";
import { formatBRL, formatNum } from "@/lib/format";
import { formatData, hojeISO } from "@/lib/datas";
import { CompraForm, type CorOpcao } from "../compra-form";
import { excluirCompra } from "../actions";

export default async function ComprasPage({ searchParams }: PageProps<"/cores/compras">) {
  await exigirLoja();
  const sp = await searchParams;
  const corId = typeof sp.cor === "string" ? Number(sp.cor) : undefined;

  const supabase = await createClient();
  const beads = supabase.schema("beads");
  const [cores, compras] = await Promise.all([
    beads.from("v_cor_estoque").select("cor_id, nome, marca, tamanho, beads_por_grama").eq("ativo", true).order("tamanho").order("nome"),
    beads.from("v_compra_bead_preco").select("*").order("data", { ascending: false }).order("id", { ascending: false }).limit(100),
  ]);
  const erro = cores.error ?? compras.error;
  if (erro) throw erro;

  const opcoes: CorOpcao[] = (cores.data ?? []).map((c) => ({
    id: c.cor_id!,
    nome: c.nome!,
    marca: c.marca!,
    tamanho: c.tamanho!,
    beads_por_grama: Number(c.beads_por_grama),
  }));

  return (
    <div className="flex flex-col gap-4">
      <Link href="/cores" className="text-sm text-muted-foreground">← Cores</Link>
      <h1 className="text-2xl font-semibold">Compras de beads</h1>
      <Card>
        <CompraForm cores={opcoes} corId={corId} hoje={hojeISO()} />
      </Card>

      <h2 className="font-semibold">Últimas compras</h2>
      <ul className="flex flex-col gap-2">
        {compras.data?.map((cp) => (
          <li key={cp.id} className="flex items-start gap-3 rounded-xl border border-border bg-card p-3 text-sm">
            <div className="min-w-0 flex-1">
              <p className="font-medium">
                <Link href={`/cores/${cp.cor_id}`} className="hover:underline">{cp.cor}</Link> · {formatNum(cp.qtd_beads)} beads
                {cp.ultima_compra && <span className="ml-2 rounded bg-primary/10 px-1.5 py-0.5 text-xs text-primary">última</span>}
              </p>
              <p className="text-muted-foreground">
                {formatData(cp.data)} · {formatBRL(cp.valor_pago)} · {formatBRL(cp.preco_por_mil)}/mil
                {cp.fornecedor && ` · ${cp.fornecedor}`}
              </p>
              <LinkAnuncio href={cp.link_anuncio} />
            </div>
            <BotaoExcluir acao={excluirCompra.bind(null, cp.id!)} rotulo="Excluir compra" />
          </li>
        ))}
      </ul>
      {!compras.data?.length && <p className="text-sm text-muted-foreground">Nenhuma compra ainda.</p>}
    </div>
  );
}
