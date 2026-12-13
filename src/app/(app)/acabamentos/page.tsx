import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { Card } from "@/components/ui/card";
import { formatBRL, formatNum } from "@/lib/format";
import { cn } from "@/lib/utils";
import { AcabamentoForm } from "./acabamento-form";

export default async function AcabamentosPage() {
  await exigirLoja();
  const { data, error } = await (await createClient())
    .schema("beads")
    .from("v_acabamento_estoque")
    .select("*")
    .order("nome");
  if (error) throw error;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Acabamentos</h1>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {data?.map((a) => (
          <li key={a.acabamento_id}>
            <Link
              href={`/acabamentos/${a.acabamento_id}`}
              className={cn(
                "flex items-center justify-between gap-3 rounded-xl border bg-card p-3 hover:border-primary",
                a.estoque_baixo ? "border-accent" : "border-border",
              )}
            >
              <div>
                <p className="font-medium">{a.nome}</p>
                <p className="text-xs text-muted-foreground">{formatBRL(a.custo_unitario)} por unidade</p>
              </div>
              <div className="text-right">
                <p className={cn("font-semibold", a.estoque_baixo && "text-accent")}>{formatNum(a.estoque)}</p>
                <p className="text-xs text-muted-foreground">mín. {formatNum(a.estoque_minimo)}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {!data?.length && <p className="text-sm text-muted-foreground">Nenhum acabamento ainda.</p>}

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Novo acabamento</h2>
        <AcabamentoForm />
      </Card>
    </div>
  );
}
