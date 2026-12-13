"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { carregarExemplo } from "./actions";

export function ExemploButton() {
  const [r, setR] = useState<{ erro?: string; ok?: string }>({});
  const [pendente, startTransition] = useTransition();
  return (
    <div className="flex flex-col gap-2">
      <Button variant="outline" disabled={pendente} onClick={() => startTransition(async () => setR(await carregarExemplo()))}>
        {pendente ? "Carregando…" : "Carregar dados de exemplo"}
      </Button>
      {r.erro && <Alert>{r.erro}</Alert>}
      {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
    </div>
  );
}
