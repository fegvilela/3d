"use client";

import { useState, useTransition } from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { salvarItens, type Resultado } from "../actions";

type Linha = { produto_id: number; nome: string; estoque: number; vendidos: number; qtd_levada: number };

// Lista de produtos com +/− para marcar quantos foram levados para a feira
export function ItensEditor({ eventoId, linhas }: { eventoId: number; linhas: Linha[] }) {
  const [itens, setItens] = useState(linhas);
  const [r, setR] = useState<Resultado>({});
  const [pendente, startTransition] = useTransition();
  const mudar = (id: number, d: number) =>
    setItens((l) => l.map((i) => (i.produto_id === id ? { ...i, qtd_levada: Math.max(0, i.qtd_levada + d) } : i)));
  const total = itens.reduce((s, i) => s + i.qtd_levada, 0);

  return (
    <div className="flex flex-col gap-3">
      <ul className="divide-y divide-border rounded-xl border border-border bg-card text-sm">
        {itens.map((i) => (
          <li key={i.produto_id} className="flex items-center justify-between gap-2 px-3 py-2">
            <span>
              {i.nome}
              <span className="block text-xs text-muted-foreground">
                estoque {i.estoque} · vendidos aqui {i.vendidos}
              </span>
            </span>
            <span className="flex items-center gap-1">
              <Button type="button" variant="outline" size="sm" className="w-10 px-0" aria-label={`Menos ${i.nome}`} onClick={() => mudar(i.produto_id, -1)}>
                <Minus className="size-4" />
              </Button>
              <input
                aria-label={`Levados ${i.nome}`}
                inputMode="numeric"
                className="h-10 w-12 rounded-lg border border-border bg-card text-center"
                value={i.qtd_levada}
                onChange={(e) => {
                  const v = Number(e.target.value.replace(/\D/g, "") || 0);
                  setItens((l) => l.map((x) => (x.produto_id === i.produto_id ? { ...x, qtd_levada: v } : x)));
                }}
              />
              <Button type="button" variant="outline" size="sm" className="w-10 px-0" aria-label={`Mais ${i.nome}`} onClick={() => mudar(i.produto_id, 1)}>
                <Plus className="size-4" />
              </Button>
            </span>
          </li>
        ))}
      </ul>
      {r.erro && <Alert>{r.erro}</Alert>}
      {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
      <Button
        type="button"
        disabled={pendente}
        onClick={() =>
          startTransition(async () =>
            setR(await salvarItens(eventoId, { itens: itens.map(({ produto_id, qtd_levada }) => ({ produto_id, qtd_levada })) })),
          )
        }
      >
        {pendente ? "Salvando…" : `Salvar lista (${total} peças)`}
      </Button>
    </div>
  );
}
