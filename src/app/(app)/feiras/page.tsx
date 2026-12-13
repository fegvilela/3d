import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { Card } from "@/components/ui/card";
import { formatBRL } from "@/lib/format";
import { formatData, hojeISO } from "@/lib/datas";
import { EventoForm } from "./evento-form";

export default async function FeirasPage() {
  await exigirLoja();
  const supabase = await createClient();
  const [eventos, resultados] = await Promise.all([
    supabase.schema("core").from("evento").select("id, nome, data, local, encerrado").order("data", { ascending: false }),
    supabase.schema("beads").from("v_evento_resultado").select("*"),
  ]);
  const erro = eventos.error ?? resultados.error;
  if (erro) throw erro;
  const res = new Map((resultados.data ?? []).map((r) => [r.evento_id, r]));

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Feiras</h1>
      <details className="rounded-xl border border-border bg-card p-4">
        <summary className="cursor-pointer font-medium text-primary">Nova feira</summary>
        <div className="pt-4">
          <EventoForm valores={{ data: hojeISO(), taxa_fixa: 0, taxa_pct: 0, outros_custos: 0 }} />
        </div>
      </details>

      <div className="grid gap-3 md:grid-cols-2">
        {eventos.data?.map((e) => {
          const r = res.get(e.id);
          return (
            <Link key={e.id} href={`/feiras/${e.id}`}>
              <Card className="flex flex-col gap-1 p-4 hover:border-primary">
                <p className="flex items-center justify-between font-medium">
                  {e.nome}
                  <span className={e.encerrado ? "text-xs text-muted-foreground" : "text-xs text-primary"}>
                    {e.encerrado ? "encerrada" : "aberta"}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatData(e.data)}
                  {e.local && ` · ${e.local}`}
                </p>
                <p className="text-sm">
                  {r?.itens_vendidos ?? 0} vendidos de {r?.itens_levados ?? 0} levados · faturou {formatBRL(r?.faturamento ?? 0)} ·
                  resultado <strong>{formatBRL(r?.resultado ?? 0)}</strong>
                </p>
              </Card>
            </Link>
          );
        })}
        {!eventos.data?.length && <p className="text-muted-foreground">Nenhuma feira cadastrada.</p>}
      </div>
    </div>
  );
}
