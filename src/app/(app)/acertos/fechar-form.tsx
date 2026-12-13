"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { fecharAcerto, type Resultado } from "./actions";

export function FecharForm({ disabled }: { disabled: boolean }) {
  const [obs, setObs] = useState("");
  const [confirmar, setConfirmar] = useState(false);
  const [r, setR] = useState<Resultado>({});
  const [pendente, startTransition] = useTransition();
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="obs_acerto" className="text-sm font-medium">
        Observação (opcional)
      </label>
      <Input id="obs_acerto" value={obs} onChange={(e) => setObs(e.target.value)} placeholder="ex.: Pix feito em 13/12" />
      {r.erro && <Alert>{r.erro}</Alert>}
      {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
      {confirmar ? (
        <div className="flex gap-2">
          <Button
            type="button"
            className="flex-1"
            disabled={pendente}
            onClick={() =>
              startTransition(async () => {
                setR(await fecharAcerto(obs));
                setConfirmar(false);
                setObs("");
              })
            }
          >
            {pendente ? "Salvando…" : "Confirmar acerto"}
          </Button>
          <Button type="button" variant="outline" onClick={() => setConfirmar(false)}>
            Cancelar
          </Button>
        </div>
      ) : (
        <Button type="button" disabled={disabled} onClick={() => setConfirmar(true)}>
          Marcar como acertado
        </Button>
      )}
    </div>
  );
}
