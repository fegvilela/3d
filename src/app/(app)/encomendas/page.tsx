import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { Card } from "@/components/ui/card";
import { ROTULO_STATUS_ENCOMENDA, STATUS_ENCOMENDA } from "@/lib/schemas/beads";
import { formatBRL } from "@/lib/format";
import { formatData, hojeISO } from "@/lib/datas";
import { EncomendaForm } from "./encomenda-form";

export default async function EncomendasPage({ searchParams }: PageProps<"/encomendas">) {
  await exigirLoja();
  const verTodas = (await searchParams).todas === "1";
  const beads = (await createClient()).schema("beads");
  const [encomendas, produtos] = await Promise.all([
    beads.from("v_encomenda_resumo").select("*").order("prazo", { ascending: true, nullsFirst: false }).order("encomenda_id"),
    beads.from("v_produto_preco").select("produto_id, nome_produto, preco_praticado, preco_sugerido").order("nome_produto"),
  ]);
  const erro = encomendas.error ?? produtos.error;
  if (erro) throw erro;
  const hoje = hojeISO();
  const status = STATUS_ENCOMENDA.filter((s) => verTodas || (s !== "entregue" && s !== "cancelada"));

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Encomendas</h1>
      <details className="rounded-xl border border-border bg-card p-4">
        <summary className="cursor-pointer font-medium text-primary">Nova encomenda</summary>
        <div className="pt-4">
          <EncomendaForm
            produtos={(produtos.data ?? []).map((p) => ({
              id: p.produto_id!,
              nome: p.nome_produto!,
              preco: Number(p.preco_praticado ?? p.preco_sugerido ?? 0),
            }))}
            valores={{ data_pedido: hojeISO(), sinal_pago: 0, itens: [{ qtd: 1, preco_unit: 0 }] as never }}
          />
        </div>
      </details>

      {status.map((s) => {
        const lista = (encomendas.data ?? []).filter((e) => e.status === s);
        if (!lista.length) return null;
        return (
          <section key={s} className="flex flex-col gap-2">
            <h2 className="text-sm font-medium text-muted-foreground">
              {ROTULO_STATUS_ENCOMENDA[s]} · {lista.length}
            </h2>
            <div className="grid gap-2 md:grid-cols-2">
              {lista.map((e) => {
                const atrasada = e.prazo && e.prazo < hoje && s !== "entregue" && s !== "cancelada";
                return (
                  <Link key={e.encomenda_id} href={`/encomendas/${e.encomenda_id}`}>
                    <Card className="flex flex-col gap-1 p-3 hover:border-primary">
                      <p className="flex justify-between font-medium">
                        {e.cliente_nome}
                        <span>{formatBRL(e.total_itens)}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {e.pecas} peças · {e.pecas_prontas} prontas · saldo {formatBRL(e.saldo)}
                        {e.prazo && (
                          <span className={atrasada ? "font-medium text-red-600" : ""}>
                            {" "}
                            · prazo {formatData(e.prazo)}
                            {atrasada && " (atrasada)"}
                          </span>
                        )}
                      </p>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
      {!encomendas.data?.length && <p className="text-muted-foreground">Nenhuma encomenda ainda.</p>}
      <Link href={verTodas ? "/encomendas" : "/encomendas?todas=1"} className="text-sm text-primary">
        {verTodas ? "Esconder entregues e canceladas" : "Ver entregues e canceladas"}
      </Link>
    </div>
  );
}
