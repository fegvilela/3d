"use client";

import { useEffect, useState, useTransition } from "react";
import { Pause, Play } from "lucide-react";
import { ETAPAS, ROTULO_ETAPA } from "@/lib/schemas/beads";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { iniciarCronometro, pararCronometro } from "./actions";

function hms(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h > 0 ? `${h}:` : ""}${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function Cronometro({
  loteId,
  rodando,
}: {
  loteId: number;
  rodando: { etapa: (typeof ETAPAS)[number]; inicio: string } | null;
}) {
  const [agora, setAgora] = useState(() => Date.now());
  const [erro, setErro] = useState<string>();
  const [pendente, startTransition] = useTransition();

  useEffect(() => {
    if (!rodando) return;
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, [rodando]);

  const run = (f: () => Promise<{ erro?: string }>) =>
    startTransition(async () => {
      const r = await f();
      setErro(r.erro);
      setAgora(Date.now());
    });

  return (
    <div className="flex flex-col gap-3">
      {rodando ? (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-primary/10 p-4">
          <div>
            <p className="text-sm text-primary">{ROTULO_ETAPA[rodando.etapa]}</p>
            <p className="font-mono text-3xl font-semibold tabular-nums">{hms(agora - new Date(rodando.inicio).getTime())}</p>
          </div>
          <Button onClick={() => run(() => pararCronometro(loteId))} disabled={pendente} size="lg">
            <Pause className="size-5" /> Parar
          </Button>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Nenhum cronômetro rodando. Toque na etapa para começar.</p>
      )}
      <div className="grid grid-cols-2 gap-2">
        {ETAPAS.map((e) => (
          <Button
            key={e}
            variant={rodando?.etapa === e ? "default" : "outline"}
            disabled={pendente || rodando?.etapa === e}
            onClick={() => run(() => iniciarCronometro(loteId, e))}
          >
            <Play className="size-4" /> {ROTULO_ETAPA[e]}
          </Button>
        ))}
      </div>
      {erro && <Alert>{erro}</Alert>}
    </div>
  );
}
