"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";

// Exclusão em dois toques (sem confirm() do navegador). A action pode devolver { erro }.
export function BotaoExcluir({
  acao,
  rotulo = "Excluir",
}: {
  acao: () => Promise<void | { erro?: string }>;
  rotulo?: string;
}) {
  const [pendente, startTransition] = useTransition();
  const [erro, setErro] = useState<string>();
  return (
    <details className="relative inline-block">
      <summary className="cursor-pointer list-none rounded p-1 text-muted-foreground hover:bg-muted" aria-label={rotulo}>
        <Trash2 className="size-4" />
      </summary>
      <div className="absolute right-0 z-10 mt-1 flex w-max max-w-64 flex-col gap-1">
        <button
          type="button"
          disabled={pendente}
          onClick={() =>
            startTransition(async () => {
              const r = await acao();
              setErro(r && r.erro ? r.erro : undefined);
            })
          }
          className="whitespace-nowrap rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white shadow"
        >
          {pendente ? "Excluindo…" : `Confirmar: ${rotulo.toLowerCase()}`}
        </button>
        {erro && <p className="rounded-lg bg-red-50 p-2 text-xs text-red-700 shadow">{erro}</p>}
      </div>
    </details>
  );
}
