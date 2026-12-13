"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";

// Exclusão em dois toques (sem confirm() do navegador)
export function BotaoExcluir({ acao, rotulo = "Excluir" }: { acao: () => Promise<void>; rotulo?: string }) {
  const [pendente, startTransition] = useTransition();
  return (
    <details className="relative inline-block">
      <summary className="cursor-pointer list-none rounded p-1 text-muted-foreground hover:bg-muted" aria-label={rotulo}>
        <Trash2 className="size-4" />
      </summary>
      <button
        type="button"
        disabled={pendente}
        onClick={() => startTransition(acao)}
        className="absolute right-0 z-10 mt-1 whitespace-nowrap rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white shadow"
      >
        {pendente ? "Excluindo…" : `Confirmar: ${rotulo.toLowerCase()}`}
      </button>
    </details>
  );
}
