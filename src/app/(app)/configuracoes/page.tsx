import { createClient } from "@/lib/supabase/server";
import { exigirLoja, getSessao } from "@/lib/dal";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { sair } from "@/app/(auth)/login/actions";
import { MembroForm } from "./membro-form";
import { ExemploButton } from "./exemplo-button";
import { ConfigForm } from "./config-form";
import { FormaForm } from "./forma-form";

export default async function ConfiguracoesPage() {
  const [loja, sessao] = await Promise.all([exigirLoja(), getSessao()]);
  const supabase = await createClient();

  const [membros, cfg, formas] = await Promise.all([
    supabase.schema("core").rpc("membros_da_loja"),
    supabase.schema("beads").from("configuracao").select("*").eq("loja_id", loja.id).single(),
    supabase.schema("core").from("forma_pagamento").select("id, nome, taxa_perc, taxa_fixa, ativo").order("id"),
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

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Valores padrão</h2>
        <ConfigForm
          valores={{
            valor_hora: Number(c.valor_hora),
            perc_perda_pct: Number(c.perc_perda_padrao) * 100,
            indireto_tipo: c.indireto_tipo as "fixo" | "percentual",
            indireto_valor: c.indireto_tipo === "fixo" ? Number(c.indireto_valor) : Number(c.indireto_valor) * 100,
            taxa_venda_pct: Number(c.taxa_venda_padrao) * 100,
            margem_pct: Number(c.margem_padrao) * 100,
            divisao_lucro_pct: Number(loja.divisao_lucro_perc) * 100,
            beads_por_grama_5mm: Number(c.beads_por_grama_5mm),
            beads_por_grama_2_6mm: Number(c.beads_por_grama_2_6mm),
          }}
        />
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Formas de pagamento</h2>
        <p className="text-xs text-muted-foreground">Nome · taxa % · taxa fixa (R$). A taxa é gravada em cada venda.</p>
        {formas.data?.map((f) => (
          <FormaForm
            key={f.id}
            id={f.id}
            valores={{ nome: f.nome, taxa_pct: Number(f.taxa_perc) * 100, taxa_fixa: Number(f.taxa_fixa), ativo: f.ativo }}
          />
        ))}
        <FormaForm />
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
