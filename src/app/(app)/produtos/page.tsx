import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { Card } from "@/components/ui/card";
import { formatBRL, formatPct } from "@/lib/format";

export default async function ProdutosPage() {
  await exigirLoja();
  const beads = (await createClient()).schema("beads");
  const [precos, estoque] = await Promise.all([
    beads.from("v_produto_preco").select("produto_id, nome_produto, custo_total, preco_sugerido, preco_praticado, margem_real, lucro_por_hora").order("nome_produto"),
    beads.from("v_produto_estoque").select("produto_id, estoque"),
  ]);
  if (precos.error ?? estoque.error) throw precos.error ?? estoque.error;
  const est = new Map((estoque.data ?? []).map((e) => [e.produto_id, e.estoque]));

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Produtos</h1>
      <p className="text-sm text-muted-foreground">Para criar um produto, abra o modelo e use “Novo produto”.</p>
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="text-left text-muted-foreground">
            <tr>
              <th className="px-4 py-2 font-medium">Produto</th>
              <th className="px-2 py-2 text-right font-medium">Estoque</th>
              <th className="px-2 py-2 text-right font-medium">Custo</th>
              <th className="px-2 py-2 text-right font-medium">Sugerido</th>
              <th className="px-2 py-2 text-right font-medium">Praticado</th>
              <th className="px-2 py-2 text-right font-medium">Margem</th>
              <th className="px-4 py-2 text-right font-medium">Lucro/h</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {precos.data?.map((p) => (
              <tr key={p.produto_id}>
                <td className="px-4 py-2">
                  <Link href={`/produtos/${p.produto_id}`} className="text-primary hover:underline">{p.nome_produto}</Link>
                </td>
                <td className="px-2 py-2 text-right">{est.get(p.produto_id) ?? 0}</td>
                <td className="px-2 py-2 text-right">{formatBRL(p.custo_total)}</td>
                <td className="px-2 py-2 text-right">{formatBRL(p.preco_sugerido)}</td>
                <td className="px-2 py-2 text-right">{formatBRL(p.preco_praticado)}</td>
                <td className="px-2 py-2 text-right">{formatPct(p.margem_real)}</td>
                <td className="px-4 py-2 text-right">{formatBRL(p.lucro_por_hora)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
