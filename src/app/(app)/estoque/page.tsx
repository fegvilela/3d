import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { AjusteForm } from "@/components/beads/ajuste-form";
import { ROTULO_TIPO } from "@/lib/schemas/beads";
import { formatBRL, formatNum } from "@/lib/format";
import { ajustarProduto } from "./actions";

export default async function EstoquePage() {
  await exigirLoja();
  const beads = (await createClient()).schema("beads");
  const [est, preco, lotes] = await Promise.all([
    beads.from("v_produto_estoque").select("*").order("nome_produto"),
    beads.from("v_produto_preco").select("produto_id, custo_total, preco_praticado"),
    beads.from("v_lote_lista").select("produto_id, qtd, status").not("status", "in", "(pronto,cancelado)"),
  ]);
  if (est.error ?? preco.error ?? lotes.error) throw est.error ?? preco.error ?? lotes.error;
  const pm = new Map((preco.data ?? []).map((p) => [p.produto_id, p]));
  const emProducao = new Map<number, number>();
  (lotes.data ?? []).forEach((l) => emProducao.set(l.produto_id!, (emProducao.get(l.produto_id!) ?? 0) + l.qtd!));
  const totalCusto = (est.data ?? []).reduce((s, e) => s + Number(e.estoque) * Number(pm.get(e.produto_id)?.custo_total ?? 0), 0);
  const totalVenda = (est.data ?? []).reduce((s, e) => s + Number(e.estoque) * Number(pm.get(e.produto_id)?.preco_praticado ?? 0), 0);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Estoque de produtos prontos</h1>
      <p className="text-sm text-muted-foreground">
        Valor em estoque: {formatBRL(totalCusto)} de custo · {formatBRL(totalVenda)} a preço de venda
      </p>
      <ul className="flex flex-col gap-2">
        {est.data?.map((e) => (
          <li key={e.produto_id} className="rounded-xl border border-border bg-card p-3">
            <details>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2">
                <span>
                  <span className="font-medium">{e.nome_produto}</span>
                  <span className="block text-xs text-muted-foreground">
                    {ROTULO_TIPO[e.tipo!]}
                    {emProducao.get(e.produto_id!) ? ` · ${emProducao.get(e.produto_id!)} em produção` : ""}
                  </span>
                </span>
                <span className="text-xl font-semibold">{formatNum(e.estoque)}</span>
              </summary>
              <div className="flex flex-col gap-2 pt-3">
                <AjusteForm acao={ajustarProduto.bind(null, e.produto_id!)} unidade="un" />
                <Link href={`/produtos/${e.produto_id}`} className="text-sm text-primary underline">Abrir produto</Link>
              </div>
            </details>
          </li>
        ))}
      </ul>
      {!est.data?.length && <p className="text-sm text-muted-foreground">Nenhum produto ainda.</p>}
    </div>
  );
}
