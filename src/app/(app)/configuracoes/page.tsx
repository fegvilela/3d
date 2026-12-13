import { createClient } from "@/lib/supabase/server";
import { exigirLoja, getSessao } from "@/lib/dal";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatBRL, formatPct } from "@/lib/format";
import { sair } from "@/app/(auth)/login/actions";
import { MembroForm } from "./membro-form";
import { ExemploButton } from "./exemplo-button";

export default async function ConfiguracoesPage() {
  const [loja, sessao] = await Promise.all([exigirLoja(), getSessao()]);
  const supabase = await createClient();

  const [membros, cfg, formas] = await Promise.all([
    supabase.schema("core").rpc("membros_da_loja"),
    supabase.schema("beads").from("configuracao").select("*").eq("loja_id", loja.id).single(),
    supabase.schema("core").from("forma_pagamento").select("id, nome, taxa_perc, taxa_fixa").order("id"),
  ]);
  const erro = membros.error ?? cfg.error ?? formas.error;
  if (erro) throw erro;

  const souDona = membros.data?.some((m) => m.user_id === sessao.userId && m.papel === "dono");
  const c = cfg.data;
  if (!c) throw new Error("Configuração da loja não encontrada");

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Configurações</h1>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Membros de {loja.nome}</h2>
        <ul className="divide-y divide-border text-sm">
          {membros.data?.map((m) => (
            <li key={m.user_id} className="flex justify-between py-2">
              <span>{m.email}</span>
              <span className="text-muted-foreground">{m.papel === "dono" ? "dona" : "membro"}</span>
            </li>
          ))}
        </ul>
        {souDona && (
          <>
            <p className="text-sm text-muted-foreground">
              A pessoa precisa criar a conta primeiro. Depois, adicione pelo e-mail dela.
            </p>
            <MembroForm />
          </>
        )}
      </Card>

      <Card className="flex flex-col gap-2 text-sm">
        <h2 className="font-semibold">Valores padrão</h2>
        <p className="text-muted-foreground">A edição destes valores chega na etapa (d), junto com a precificação.</p>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1">
          <dt>Valor da hora</dt>
          <dd className="text-right">{formatBRL(c.valor_hora)}</dd>
          <dt>Perda padrão</dt>
          <dd className="text-right">{formatPct(c.perc_perda_padrao)}</dd>
          <dt>Indiretos</dt>
          <dd className="text-right">
            {c.indireto_tipo === "fixo" ? formatBRL(c.indireto_valor) : formatPct(c.indireto_valor)}
          </dd>
          <dt>Taxa de venda (preço sugerido)</dt>
          <dd className="text-right">{formatPct(c.taxa_venda_padrao)}</dd>
          <dt>Margem padrão</dt>
          <dd className="text-right">{formatPct(c.margem_padrao)}</dd>
          <dt>Divisão do lucro (quem vende)</dt>
          <dd className="text-right">{formatPct(c.divisao_lucro_perc)}</dd>
        </dl>
        <h3 className="mt-2 font-semibold">Formas de pagamento</h3>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
          {formas.data?.map((f) => (
            <li key={f.id} className="contents">
              <span>{f.nome}</span>
              <span className="text-right">{formatPct(f.taxa_perc)}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Dados de exemplo</h2>
        <p className="text-sm text-muted-foreground">
          Cria 5 cores Hama Mini, acabamentos, o Lacinho (280 beads), o Lacinho Shiny e 3 produtos. Só funciona uma vez.
        </p>
        <ExemploButton />
      </Card>

      <form action={sair}>
        <Button variant="ghost" className="w-full">
          Sair ({sessao.email})
        </Button>
      </form>
    </div>
  );
}
