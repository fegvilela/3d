import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { buttonVariants } from "@/components/ui/button";
import { Swatch } from "@/components/beads/swatch";
import { formatBRL, formatNum } from "@/lib/format";
import { cn } from "@/lib/utils";

export default async function CoresPage({ searchParams }: PageProps<"/cores">) {
  await exigirLoja();
  const sp = await searchParams;
  const tamanho = typeof sp.tamanho === "string" ? sp.tamanho : undefined;
  const filtro = typeof sp.filtro === "string" ? sp.filtro : "ativas";

  const supabase = await createClient();
  let q = supabase
    .schema("beads")
    .from("v_cor_estoque")
    .select("cor_id, nome, hex, marca, tamanho, codigo_fabricante, estoque_beads, estoque_g, custo_por_bead, estoque_minimo, estoque_baixo, ativo")
    .order("tamanho")
    .order("nome");
  if (tamanho === "2.6mm" || tamanho === "5mm") q = q.eq("tamanho", tamanho);
  if (filtro === "ativas") q = q.eq("ativo", true);
  if (filtro === "baixo") q = q.eq("estoque_baixo", true).eq("ativo", true);
  const { data: cores, error } = await q;
  if (error) throw error;

  const chip = (label: string, params: Record<string, string | undefined>) => {
    const s = new URLSearchParams(Object.entries({ tamanho, filtro, ...params }).filter(([, v]) => v) as [string, string][]);
    const ativo = Object.entries(params).every(([k, v]) => (k === "tamanho" ? tamanho : filtro) === v);
    return (
      <Link
        key={label}
        href={`/cores?${s}`}
        className={cn("rounded-full border px-3 py-1 text-sm", ativo ? "border-primary bg-primary/10 text-primary" : "border-border bg-card")}
      >
        {label}
      </Link>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Cores</h1>
        <div className="flex gap-2">
          <Link href="/cores/compras" className={buttonVariants({ variant: "secondary", size: "sm" })}>
            Registrar compra
          </Link>
          <Link href="/cores/nova" className={buttonVariants({ size: "sm" })}>
            Nova cor
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {chip("Todos os tamanhos", { tamanho: undefined })}
        {chip("2.6mm", { tamanho: "2.6mm" })}
        {chip("5mm", { tamanho: "5mm" })}
        <span className="mx-1 w-px bg-border" />
        {chip("Ativas", { filtro: "ativas" })}
        {chip("Estoque baixo", { filtro: "baixo" })}
        {chip("Todas", { filtro: "todas" })}
      </div>

      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {cores?.map((c) => (
          <li key={c.cor_id}>
            <Link
              href={`/cores/${c.cor_id}`}
              className={cn(
                "flex items-center gap-3 rounded-xl border bg-card p-3 hover:border-primary",
                c.estoque_baixo && c.ativo ? "border-accent" : "border-border",
                !c.ativo && "opacity-50",
              )}
            >
              <Swatch hex={c.hex} className="size-9" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">
                  {c.nome}
                  {c.codigo_fabricante && <span className="text-muted-foreground"> · {c.codigo_fabricante}</span>}
                </p>
                <p className="text-xs text-muted-foreground">
                  {c.marca} {c.tamanho} · {formatBRL(Number(c.custo_por_bead) * 1000)}/mil
                </p>
              </div>
              <div className="text-right">
                <p className={cn("font-semibold", c.estoque_baixo && c.ativo && "text-accent")}>{formatNum(c.estoque_beads)}</p>
                <p className="text-xs text-muted-foreground">{formatNum(c.estoque_g)} g</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {!cores?.length && <p className="text-sm text-muted-foreground">Nenhuma cor neste filtro.</p>}
    </div>
  );
}
