import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { urlsAssinadas } from "@/lib/fotos";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Swatch } from "@/components/beads/swatch";
import { FotoUpload } from "@/components/beads/foto-upload";
import { BotaoExcluir } from "@/components/beads/botao-excluir";
import { formatBRL, formatNum } from "@/lib/format";
import { ROTULO_COMPLEXIDADE } from "@/lib/schemas/beads";
import { ModeloForm } from "../modelo-form";
import { ReceitaEditor, type CorOpt } from "../receita-editor";
import { VariacaoForm } from "../variacao-form";
import { ProdutoNovoForm } from "../produto-novo-form";
import { alternarAtivoModelo, excluirVariacao, salvarFotoModelo } from "../actions";

export default async function ModeloPage({ params }: PageProps<"/modelos/[id]">) {
  const loja = await exigirLoja();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const beads = (await createClient()).schema("beads");
  const [modelo, receita, cores, variacoes] = await Promise.all([
    beads.from("modelo").select("*").eq("id", id).maybeSingle(),
    beads.from("modelo_cor").select("cor_id, qtd").eq("modelo_id", id),
    beads.from("cor").select("id, nome, hex, tamanho").eq("ativo", true).order("tamanho").order("nome"),
    beads.from("modelo_variacao").select("id, nome, variacao_troca(cor_origem_id, cor_destino_id)").eq("modelo_id", id).order("id"),
  ]);
  const erro = modelo.error ?? receita.error ?? cores.error ?? variacoes.error;
  if (erro) throw erro;
  const m = modelo.data;
  if (!m) notFound();

  const varIds = (variacoes.data ?? []).map((v) => v.id);
  const [vcores, produtos] = await Promise.all([
    beads.from("v_variacao_cor").select("variacao_id, cor_id, qtd").in("variacao_id", varIds),
    beads.from("v_produto_preco").select("produto_id, nome_produto, tipo, variacao, custo_total, preco_sugerido, preco_praticado").eq("modelo_id", id).order("nome_produto"),
  ]);
  if (vcores.error ?? produtos.error) throw vcores.error ?? produtos.error;

  // Cores usadas na receita podem estar inativas: completa a lista com elas
  const todasCores = new Map<number, CorOpt>((cores.data ?? []).map((c) => [c.id, c]));
  const faltando = [...new Set((vcores.data ?? []).map((v) => v.cor_id!))].filter((cid) => !todasCores.has(cid));
  if (faltando.length) {
    const { data } = await beads.from("cor").select("id, nome, hex, tamanho").in("id", faltando);
    data?.forEach((c) => todasCores.set(c.id, c));
  }
  const coresOpt = [...todasCores.values()];
  const coresReceita = (receita.data ?? []).map((r) => todasCores.get(r.cor_id)).filter((c): c is CorOpt => !!c);
  const fotos = await urlsAssinadas([m.foto_path]);
  const total = (receita.data ?? []).reduce((s, r) => s + r.qtd, 0);

  return (
    <div className="flex flex-col gap-4">
      <Link href="/modelos" className="text-sm text-muted-foreground">← Modelos</Link>
      <div className="grid gap-4 md:grid-cols-[16rem_1fr]">
        <FotoUpload
          pasta={`${loja.id}/modelo/${id}`}
          url={m.foto_path ? fotos.get(m.foto_path) : undefined}
          salvar={salvarFotoModelo.bind(null, id)}
        />
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">{m.nome}</h1>
          <p className="text-sm text-muted-foreground">
            {formatNum(total)} beads
            {m.largura && m.altura ? ` · ${m.largura}×${m.altura}` : ""}
            {m.tipo_placa ? ` · ${m.tipo_placa}` : ""} · complexidade {ROTULO_COMPLEXIDADE[m.complexidade].toLowerCase()}
            {!m.ativo && " · inativo"}
          </p>
          {m.observacoes && <p className="mt-2 text-sm">{m.observacoes}</p>}
        </div>
      </div>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Receita de cores</h2>
        <ReceitaEditor modeloId={id} cores={coresOpt} itens={(receita.data ?? []).map((r) => ({ cor_id: r.cor_id, qtd: r.qtd }))} />
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="font-semibold">Variações</h2>
        {variacoes.data?.map((v) => {
          const linhas = (vcores.data ?? []).filter((x) => x.variacao_id === v.id).sort((a, b) => b.qtd! - a.qtd!);
          return (
            <div key={v.id} className="flex flex-col gap-2 rounded-lg border border-border p-3">
              <div className="flex items-center justify-between">
                <p className="font-medium">{v.nome}</p>
                {v.nome !== "Padrão" && <BotaoExcluir acao={excluirVariacao.bind(null, id, v.id)} rotulo="Excluir variação" />}
              </div>
              <ul className="flex flex-wrap gap-2 text-xs">
                {linhas.map((l) => {
                  const c = todasCores.get(l.cor_id!);
                  return (
                    <li key={l.cor_id} className="flex items-center gap-1 rounded-full bg-muted px-2 py-1">
                      <Swatch hex={c?.hex ?? null} className="size-4" />
                      {c?.nome} {formatNum(l.qtd)}
                    </li>
                  );
                })}
              </ul>
              {v.nome !== "Padrão" && (
                <details>
                  <summary className="cursor-pointer text-sm text-primary">Editar trocas</summary>
                  <div className="pt-3">
                    <VariacaoForm
                      modeloId={id}
                      variacaoId={v.id}
                      coresReceita={coresReceita}
                      cores={coresOpt}
                      valores={{
                        nome: v.nome,
                        trocas: v.variacao_troca.map((t) => ({ origem: t.cor_origem_id, destino: t.cor_destino_id })),
                      }}
                    />
                  </div>
                </details>
              )}
            </div>
          );
        })}
        <details className="rounded-lg border border-dashed border-border p-3">
          <summary className="cursor-pointer text-sm font-medium text-primary">Nova variação de cores</summary>
          <div className="pt-3">
            <VariacaoForm modeloId={id} coresReceita={coresReceita} cores={coresOpt} />
          </div>
        </details>
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Produtos</h2>
        <p className="text-sm text-muted-foreground">Cada produto é uma variação num formato (ímã, chaveiro…), com acabamentos, preço e estoque próprios.</p>
        <ul className="divide-y divide-border">
          {produtos.data?.map((p) => (
            <li key={p.produto_id}>
              <Link href={`/produtos/${p.produto_id}`} className="flex items-center justify-between gap-2 py-2 text-sm hover:text-primary">
                <span>{p.nome_produto}</span>
                <span className="text-right text-muted-foreground">
                  custo {formatBRL(p.custo_total)} · {p.preco_praticado != null ? `vende a ${formatBRL(p.preco_praticado)}` : `sugerido ${formatBRL(p.preco_sugerido)}`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <details className="rounded-lg border border-dashed border-border p-3">
          <summary className="cursor-pointer text-sm font-medium text-primary">Novo produto</summary>
          <div className="pt-3">
            <ProdutoNovoForm modeloId={id} variacoes={(variacoes.data ?? []).map((v) => ({ id: v.id, nome: v.nome }))} />
          </div>
        </details>
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Dados do modelo</h2>
        <ModeloForm
          id={id}
          valores={{
            nome: m.nome,
            largura: m.largura ?? undefined,
            altura: m.altura ?? undefined,
            tipo_placa: m.tipo_placa ?? "",
            complexidade: m.complexidade,
            minutos_estimados_un: m.minutos_estimados_un != null ? Number(m.minutos_estimados_un) : undefined,
            observacoes: m.observacoes ?? "",
          }}
        />
      </Card>

      <form action={alternarAtivoModelo.bind(null, id, !m.ativo)}>
        <Button variant="ghost" className="w-full">
          {m.ativo ? "Desativar modelo (some do catálogo, mantém o histórico)" : "Reativar modelo"}
        </Button>
      </form>
    </div>
  );
}
