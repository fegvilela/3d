import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { urlsAssinadas } from "@/lib/fotos";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FotoUpload } from "@/components/beads/foto-upload";
import { ResumoPreco } from "@/components/beads/resumo-preco";
import { formatNum } from "@/lib/format";
import { ProdutoForm } from "../produto-form";
import { AcabamentosEditor } from "../acabamentos-editor";
import { alternarAtivoProduto, salvarFotoProduto } from "../actions";

export default async function ProdutoPage({ params }: PageProps<"/produtos/[id]">) {
  const loja = await exigirLoja();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const beads = (await createClient()).schema("beads");
  const [prod, preco, acabs, opcoes, estoque, cfg] = await Promise.all([
    beads.from("produto").select("*").eq("id", id).maybeSingle(),
    beads.from("v_produto_preco").select("*").eq("produto_id", id).maybeSingle(),
    beads.from("produto_acabamento").select("acabamento_id, qtd").eq("produto_id", id),
    beads.from("acabamento").select("id, nome, custo_unitario").order("nome"),
    beads.from("v_produto_estoque").select("estoque").eq("produto_id", id).maybeSingle(),
    beads.from("configuracao").select("margem_padrao").eq("loja_id", loja.id).single(),
  ]);
  const erro = prod.error ?? preco.error ?? acabs.error ?? opcoes.error ?? estoque.error ?? cfg.error;
  if (erro) throw erro;
  const p = prod.data;
  const pr = preco.data;
  if (!p || !pr) notFound();
  const fotos = await urlsAssinadas([p.foto_path]);

  return (
    <div className="flex flex-col gap-4">
      <Link href={`/modelos/${pr.modelo_id}`} className="text-sm text-muted-foreground">← {pr.modelo}</Link>
      <div className="grid gap-4 md:grid-cols-[14rem_1fr]">
        <FotoUpload pasta={`${loja.id}/produto/${id}`} url={p.foto_path ? fotos.get(p.foto_path) : undefined} salvar={salvarFotoProduto.bind(null, id)} />
        <div className="flex flex-col gap-3">
          <h1 className="text-2xl font-semibold">{pr.nome_produto}</h1>
          {!p.ativo && <p className="text-sm text-accent">Produto inativo</p>}
          <div className="grid grid-cols-2 gap-3">
            <Card>
              <CardTitle>Em estoque</CardTitle>
              <p className="text-2xl font-semibold">{formatNum(estoque.data?.estoque ?? 0)}</p>
            </Card>
            <Card>
              <CardTitle>Beads</CardTitle>
              <p className="text-2xl font-semibold">{formatNum(pr.total_beads)}</p>
            </Card>
          </div>
        </div>
      </div>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Precificação</h2>
        <ResumoPreco p={pr} />
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Acabamentos por unidade</h2>
        <AcabamentosEditor
          produtoId={id}
          opcoes={(opcoes.data ?? []).map((o) => ({ ...o, custo_unitario: Number(o.custo_unitario) }))}
          itens={(acabs.data ?? []).map((a) => ({ acabamento_id: a.acabamento_id, qtd: Number(a.qtd) }))}
        />
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Dados do produto</h2>
        <ProdutoForm
          id={id}
          margemPadraoPct={Math.round(Number(cfg.data?.margem_padrao ?? 0.5) * 100)}
          valores={{
            variacao_id: p.variacao_id,
            tipo: p.tipo,
            preco_praticado: p.preco_praticado != null ? Number(p.preco_praticado) : undefined,
            margem_desejada_pct: p.margem_desejada != null ? Math.round(Number(p.margem_desejada) * 1000) / 10 : undefined,
            minutos_extra_un: Number(p.minutos_extra_un),
          }}
        />
      </Card>

      <form action={alternarAtivoProduto.bind(null, id, !p.ativo)}>
        <Button variant="ghost" className="w-full">
          {p.ativo ? "Desativar produto" : "Reativar produto"}
        </Button>
      </form>
    </div>
  );
}
