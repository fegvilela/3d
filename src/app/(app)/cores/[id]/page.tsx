import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { Card, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Swatch } from "@/components/beads/swatch";
import { LinkAnuncio } from "@/components/beads/link-anuncio";
import { BotaoExcluir } from "@/components/beads/botao-excluir";
import { AjusteForm } from "@/components/beads/ajuste-form";
import { formatBRL, formatNum } from "@/lib/format";
import { formatData } from "@/lib/datas";
import { CorForm } from "../cor-form";
import { ajustarEstoque, alternarAtivo, excluirCompra } from "../actions";

export default async function CorPage({ params }: PageProps<"/cores/[id]">) {
  await exigirLoja();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const supabase = await createClient();
  const beads = supabase.schema("beads");
  const [cor, resumo, compras, movs] = await Promise.all([
    beads.from("cor").select("*").eq("id", id).maybeSingle(),
    beads.from("v_cor_estoque").select("*").eq("cor_id", id).maybeSingle(),
    beads.from("v_compra_bead_preco").select("*").eq("cor_id", id).order("data", { ascending: false }).order("id", { ascending: false }),
    beads.from("movimento_bead").select("id, data, qtd, origem, obs").eq("cor_id", id).neq("origem", "compra").order("data", { ascending: false }).limit(20),
  ]);
  const erro = cor.error ?? resumo.error ?? compras.error ?? movs.error;
  if (erro) throw erro;
  if (!cor.data || !resumo.data) notFound();
  const c = cor.data;
  const e = resumo.data;

  return (
    <div className="flex flex-col gap-4">
      <Link href="/cores" className="text-sm text-muted-foreground">← Cores</Link>
      <div className="flex items-center gap-3">
        <Swatch hex={c.hex} className="size-12" />
        <div>
          <h1 className="text-2xl font-semibold">{c.nome}</h1>
          <p className="text-sm text-muted-foreground">
            {c.marca} {c.tamanho}
            {c.codigo_fabricante && ` · ${c.codigo_fabricante}`}
            {!c.ativo && " · inativa"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card>
          <CardTitle>Estoque</CardTitle>
          <p className={`text-2xl font-semibold ${e.estoque_baixo ? "text-accent" : ""}`}>{formatNum(e.estoque_beads)}</p>
          <p className="text-xs text-muted-foreground">mínimo {formatNum(e.estoque_minimo)}</p>
        </Card>
        <Card>
          <CardTitle>Em gramas</CardTitle>
          <p className="text-2xl font-semibold">{formatNum(e.estoque_g)} g</p>
          <p className="text-xs text-muted-foreground">{formatNum(e.beads_por_grama)} beads/g</p>
        </Card>
        <Card>
          <CardTitle>Custo médio</CardTitle>
          <p className="text-2xl font-semibold">{formatBRL(Number(e.custo_por_bead) * 1000)}</p>
          <p className="text-xs text-muted-foreground">por mil beads</p>
        </Card>
        <Card>
          <CardTitle>Compras</CardTitle>
          <p className="text-2xl font-semibold">{compras.data?.length ?? 0}</p>
          <Link href={`/cores/compras?cor=${id}`} className="text-xs text-primary underline">registrar compra</Link>
        </Card>
      </div>

      <Card className="overflow-x-auto p-0">
        <h2 className="px-4 pt-4 font-semibold">Histórico de compras</h2>
        <table className="w-full min-w-[560px] text-sm">
          <thead className="text-left text-muted-foreground">
            <tr>
              <th className="px-4 py-2 font-medium">Data</th>
              <th className="px-2 py-2 text-right font-medium">Beads</th>
              <th className="px-2 py-2 text-right font-medium">Pago</th>
              <th className="px-2 py-2 text-right font-medium">Por mil</th>
              <th className="px-2 py-2 font-medium">Fornecedor</th>
              <th className="px-2 py-2 font-medium">Anúncio</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {compras.data?.map((cp) => (
              <tr key={cp.id}>
                <td className="px-4 py-2">{formatData(cp.data)}</td>
                <td className="px-2 py-2 text-right">{formatNum(cp.qtd_beads)}</td>
                <td className="px-2 py-2 text-right">{formatBRL(cp.valor_pago)}</td>
                <td className="px-2 py-2 text-right">{formatBRL(cp.preco_por_mil)}</td>
                <td className="px-2 py-2">{cp.fornecedor ?? "—"}</td>
                <td className="px-2 py-2"><LinkAnuncio href={cp.link_anuncio} /></td>
                <td className="px-4 py-2 text-right">
                  <BotaoExcluir acao={excluirCompra.bind(null, cp.id!)} rotulo="Excluir compra" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!compras.data?.length && <p className="px-4 pb-4 text-sm text-muted-foreground">Nenhuma compra ainda.</p>}
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Ajustar estoque</h2>
        <AjusteForm acao={ajustarEstoque.bind(null, id)} unidade="beads" />
        {!!movs.data?.length && (
          <ul className="divide-y divide-border text-sm">
            {movs.data.map((m) => (
              <li key={m.id} className="flex justify-between gap-2 py-2">
                <span>
                  {formatData(m.data)} · {m.origem}
                  {m.obs && <span className="text-muted-foreground"> · {m.obs}</span>}
                </span>
                <span className={m.qtd < 0 ? "text-red-600" : "text-emerald-700"}>
                  {m.qtd > 0 ? "+" : ""}
                  {formatNum(m.qtd)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Editar cor</h2>
        <CorForm
          id={id}
          valores={{
            nome: c.nome,
            hex: c.hex,
            marca: c.marca,
            codigo_fabricante: c.codigo_fabricante ?? "",
            tamanho: c.tamanho,
            beads_por_grama: c.beads_por_grama ?? undefined,
            estoque_minimo: c.estoque_minimo,
          }}
        />
      </Card>

      <form action={alternarAtivo.bind(null, id, !c.ativo)}>
        <Button variant="ghost" className="w-full">
          {c.ativo ? "Desativar cor (some das listas, mantém o histórico)" : "Reativar cor"}
        </Button>
      </form>
      <Link href="/cores" className={buttonVariants({ variant: "outline" })}>Voltar</Link>
    </div>
  );
}
