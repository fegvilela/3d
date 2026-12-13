import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { Card, CardTitle } from "@/components/ui/card";
import { formatBRL, formatNum, formatPct } from "@/lib/format";

export default async function PainelPage() {
  const loja = await exigirLoja();
  const supabase = await createClient();
  const beads = supabase.schema("beads");

  const [cores, produtos, acerto] = await Promise.all([
    beads.from("v_cor_estoque").select("cor_id, nome, hex, tamanho, estoque_beads, estoque_baixo").order("nome"),
    beads
      .from("v_produto_preco")
      .select("produto_id, nome_produto, total_beads, custo_total, preco_sugerido, preco_praticado, margem_real, lucro_por_hora")
      .order("nome_produto"),
    beads.from("v_acerto_aberto").select("receita, lucro").maybeSingle(),
  ]);

  const erro = cores.error ?? produtos.error ?? acerto.error;
  if (erro) throw erro;

  const baixas = (cores.data ?? []).filter((c) => c.estoque_baixo);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Painel</h1>
        <p className="text-sm text-muted-foreground">{loja.nome}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card>
          <CardTitle>Cores cadastradas</CardTitle>
          <p className="text-2xl font-semibold">{formatNum(cores.data?.length)}</p>
        </Card>
        <Card>
          <CardTitle>Cores com estoque baixo</CardTitle>
          <p className={`text-2xl font-semibold ${baixas.length ? "text-accent" : ""}`}>{baixas.length}</p>
        </Card>
        <Card>
          <CardTitle>Produtos</CardTitle>
          <p className="text-2xl font-semibold">{formatNum(produtos.data?.length)}</p>
        </Card>
        <Card>
          <CardTitle>Acerto em aberto</CardTitle>
          <p className="text-2xl font-semibold">{formatBRL(acerto.data?.lucro ?? 0)}</p>
        </Card>
      </div>

      <Card className="overflow-x-auto p-0">
        <h2 className="px-4 pt-4 font-semibold">Preço dos produtos</h2>
        <table className="w-full min-w-[560px] text-sm">
          <thead className="text-left text-muted-foreground">
            <tr>
              <th className="px-4 py-2 font-medium">Produto</th>
              <th className="px-2 py-2 text-right font-medium">Beads</th>
              <th className="px-2 py-2 text-right font-medium">Custo</th>
              <th className="px-2 py-2 text-right font-medium">Sugerido</th>
              <th className="px-2 py-2 text-right font-medium">Praticado</th>
              <th className="px-4 py-2 text-right font-medium">Margem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(produtos.data ?? []).map((p) => (
              <tr key={p.produto_id}>
                <td className="px-4 py-2">{p.nome_produto}</td>
                <td className="px-2 py-2 text-right">{formatNum(p.total_beads)}</td>
                <td className="px-2 py-2 text-right">{formatBRL(p.custo_total)}</td>
                <td className="px-2 py-2 text-right">{formatBRL(p.preco_sugerido)}</td>
                <td className="px-2 py-2 text-right">{formatBRL(p.preco_praticado)}</td>
                <td className="px-4 py-2 text-right">{formatPct(p.margem_real)}</td>
              </tr>
            ))}
            {!produtos.data?.length && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">
                  Nenhum produto ainda. Em Configurações você pode carregar os dados de exemplo.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>

      {baixas.length > 0 && (
        <Card>
          <h2 className="mb-2 font-semibold">Estoque baixo</h2>
          <ul className="flex flex-wrap gap-2 text-sm">
            {baixas.map((c) => (
              <li key={c.cor_id} className="flex items-center gap-2 rounded-full bg-muted px-3 py-1">
                <span className="size-3 rounded-full border border-border" style={{ background: c.hex ?? undefined }} />
                {c.nome} · {formatNum(c.estoque_beads)}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
