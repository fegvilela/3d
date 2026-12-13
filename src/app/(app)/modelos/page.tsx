import Link from "next/link";
import { ImageIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { urlsAssinadas } from "@/lib/fotos";
import { buttonVariants } from "@/components/ui/button";
import { formatNum } from "@/lib/format";
import { cn } from "@/lib/utils";

export default async function ModelosPage({ searchParams }: PageProps<"/modelos">) {
  await exigirLoja();
  const todos = (await searchParams).todos === "1";
  let q = (await createClient()).schema("beads").from("v_modelo_resumo").select("*").order("nome");
  if (!todos) q = q.eq("ativo", true);
  const { data, error } = await q;
  if (error) throw error;
  const fotos = await urlsAssinadas((data ?? []).map((m) => m.foto_path));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Modelos</h1>
        <Link href="/modelos/novo" className={buttonVariants({ size: "sm" })}>
          Novo modelo
        </Link>
      </div>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {data?.map((m) => {
          const url = m.foto_path ? fotos.get(m.foto_path) : undefined;
          return (
            <li key={m.modelo_id}>
              <Link
                href={`/modelos/${m.modelo_id}`}
                className={cn("flex flex-col overflow-hidden rounded-xl border border-border bg-card hover:border-primary", !m.ativo && "opacity-50")}
              >
                <div className="flex aspect-square items-center justify-center bg-muted text-muted-foreground">
                  {url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={url} alt={m.nome ?? ""} className="size-full object-cover" />
                  ) : (
                    <ImageIcon className="size-8" />
                  )}
                </div>
                <div className="p-3">
                  <p className="truncate font-medium">{m.nome}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatNum(m.total_beads)} beads
                    {m.largura && m.altura ? ` · ${m.largura}×${m.altura}` : ""} · {m.produtos} produto{m.produtos === 1 ? "" : "s"}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      {!data?.length && <p className="text-sm text-muted-foreground">Nenhum modelo ainda.</p>}
      <Link href={todos ? "/modelos" : "/modelos?todos=1"} className="text-sm text-muted-foreground underline">
        {todos ? "Mostrar só os ativos" : "Mostrar também os inativos"}
      </Link>
    </div>
  );
}
