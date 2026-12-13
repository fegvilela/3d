"use client";

import { useMemo, useState, useTransition } from "react";
import { ImageIcon, Minus, Plus } from "lucide-react";
import { CANAIS, ROTULO_CANAL, numeroBR } from "@/lib/schemas/beads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import { formatBRL } from "@/lib/format";
import { cn } from "@/lib/utils";
import { registrarVenda } from "./actions";

export type ProdutoVenda = { id: number; nome: string; foto?: string; preco: number | null; estoque: number };

export function VendaRapida({
  produtos,
  formas,
  eventos,
  eventoPadrao,
}: {
  produtos: ProdutoVenda[];
  formas: { id: number; nome: string }[];
  eventos: { id: number; nome: string }[];
  eventoPadrao?: number;
}) {
  const [carrinho, setCarrinho] = useState<Record<number, { qtd: number; preco: string }>>({});
  const [forma, setForma] = useState<number>();
  const [canal, setCanal] = useState<(typeof CANAIS)[number]>(eventoPadrao ? "feira" : "whatsapp");
  const [evento, setEvento] = useState<number | undefined>(eventoPadrao);
  const [busca, setBusca] = useState("");
  const [r, setR] = useState<{ erro?: string; ok?: string }>({});
  const [pendente, startTransition] = useTransition();

  const mudar = (p: ProdutoVenda, delta: number) =>
    setCarrinho((c) => {
      const atual = c[p.id]?.qtd ?? 0;
      const qtd = Math.max(0, atual + delta);
      const novo = { ...c };
      if (qtd === 0) delete novo[p.id];
      else novo[p.id] = { qtd, preco: c[p.id]?.preco ?? (p.preco != null ? String(p.preco).replace(".", ",") : "") };
      return novo;
    });

  const itens = Object.entries(carrinho).map(([id, v]) => ({ produto_id: Number(id), qtd: v.qtd, preco_unit: numeroBR(v.preco) ?? NaN }));
  const total = itens.reduce((s, i) => s + i.qtd * (Number.isFinite(i.preco_unit) ? i.preco_unit : 0), 0);
  const filtrados = useMemo(
    () => produtos.filter((p) => p.nome.toLowerCase().includes(busca.toLowerCase())),
    [produtos, busca],
  );

  const finalizar = () =>
    startTransition(async () => {
      if (itens.some((i) => !Number.isFinite(i.preco_unit))) return setR({ erro: "Informe o preço de todos os itens." });
      const res = await registrarVenda({
        itens,
        forma_pagamento_id: forma ?? NaN,
        canal,
        evento_id: canal === "feira" ? evento : undefined,
      });
      setR(res);
      if (res.ok) setCarrinho({});
    });

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2">
        <Select aria-label="Canal" value={canal} onChange={(e) => setCanal(e.target.value as (typeof CANAIS)[number])}>
          {CANAIS.filter((c) => c !== "encomenda").map((c) => (
            <option key={c} value={c}>
              {ROTULO_CANAL[c]}
            </option>
          ))}
        </Select>
        {canal === "feira" && (
          <Select aria-label="Feira" value={evento ?? ""} onChange={(e) => setEvento(numeroBR(e.target.value))}>
            <option value="">Sem feira</option>
            {eventos.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nome}
              </option>
            ))}
          </Select>
        )}
      </div>

      <Input placeholder="Buscar produto" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar produto" />

      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {filtrados.map((p) => {
          const qtd = carrinho[p.id]?.qtd ?? 0;
          return (
            <li key={p.id} className={cn("overflow-hidden rounded-xl border bg-card", qtd ? "border-primary" : "border-border")}>
              <button type="button" onClick={() => mudar(p, 1)} className="block w-full text-left" aria-label={`Adicionar ${p.nome}`}>
                <div className="flex aspect-[4/3] items-center justify-center bg-muted text-muted-foreground">
                  {p.foto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.foto} alt="" className="size-full object-cover" />
                  ) : (
                    <ImageIcon className="size-6" />
                  )}
                </div>
                <div className="p-2">
                  <p className="line-clamp-2 text-sm font-medium leading-tight">{p.nome}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatBRL(p.preco)} · {p.estoque} em estoque
                  </p>
                </div>
              </button>
              {qtd > 0 && (
                <div className="flex items-center justify-between border-t border-border p-1">
                  <button type="button" onClick={() => mudar(p, -1)} aria-label="Menos" className="rounded p-2 hover:bg-muted">
                    <Minus className="size-4" />
                  </button>
                  <span className="font-semibold">{qtd}</span>
                  <button type="button" onClick={() => mudar(p, 1)} aria-label="Mais" className="rounded p-2 hover:bg-muted">
                    <Plus className="size-4" />
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {itens.length > 0 && (
        <div className="sticky bottom-20 z-10 flex flex-col gap-3 rounded-xl border border-primary bg-card p-4 shadow-lg md:bottom-4">
          <ul className="flex flex-col gap-1 text-sm">
            {itens.map((i) => {
              const p = produtos.find((x) => x.id === i.produto_id)!;
              return (
                <li key={i.produto_id} className="flex items-center justify-between gap-2">
                  <span className="truncate">
                    {i.qtd}× {p.nome}
                  </span>
                  <Input
                    aria-label={`Preço de ${p.nome}`}
                    inputMode="decimal"
                    className="h-9 w-24 text-right"
                    value={carrinho[i.produto_id].preco}
                    onChange={(e) => setCarrinho((c) => ({ ...c, [i.produto_id]: { ...c[i.produto_id], preco: e.target.value } }))}
                  />
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap gap-2">
            {formas.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setForma(f.id)}
                className={cn(
                  "flex-1 rounded-lg border px-3 py-2 text-sm font-medium",
                  forma === f.id ? "border-primary bg-primary text-primary-foreground" : "border-border",
                )}
              >
                {f.nome}
              </button>
            ))}
          </div>
          <Button size="lg" onClick={finalizar} disabled={pendente}>
            {pendente ? "Registrando…" : `Registrar venda · ${formatBRL(total)}`}
          </Button>
        </div>
      )}
      {r.erro && <Alert>{r.erro}</Alert>}
      {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
    </div>
  );
}
