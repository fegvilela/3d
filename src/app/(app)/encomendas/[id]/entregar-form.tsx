"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import { entregar, type Resultado } from "../actions";

export function EntregarForm({ id, formas }: { id: number; formas: { id: number; nome: string }[] }) {
  const [forma, setForma] = useState("");
  const [r, setR] = useState<Resultado>({});
  const [pendente, startTransition] = useTransition();
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="forma_entrega" className="text-sm font-medium">
        Forma de pagamento do saldo
      </label>
      <Select id="forma_entrega" value={forma} onChange={(e) => setForma(e.target.value)}>
        <option value="">Escolha…</option>
        {formas.map((f) => (
          <option key={f.id} value={f.id}>
            {f.nome}
          </option>
        ))}
      </Select>
      {r.erro && <Alert>{r.erro}</Alert>}
      {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
      <Button type="button" disabled={pendente} onClick={() => startTransition(async () => setR(await entregar(id, Number(forma))))}>
        {pendente ? "Entregando…" : "Entregar e registrar venda"}
      </Button>
    </div>
  );
}
