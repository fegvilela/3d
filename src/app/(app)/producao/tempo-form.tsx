"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ETAPAS, ROTULO_ETAPA, numeroBR, tempoManualSchema, type TempoManualInput } from "@/lib/schemas/beads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import { registrarTempo, type Resultado } from "./actions";

export function TempoForm({ loteId }: { loteId: number }) {
  const [r, setR] = useState<Resultado>({});
  const [pendente, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TempoManualInput>({ resolver: zodResolver(tempoManualSchema), defaultValues: { etapa: "montagem" } });

  return (
    <form
      onSubmit={handleSubmit((d) =>
        startTransition(async () => {
          const res = await registrarTempo(loteId, d);
          setR(res);
          if (res.ok) reset({ etapa: d.etapa });
        }),
      )}
      className="flex flex-col gap-2"
      noValidate
    >
      <div className="flex gap-2">
        <Select aria-label="Etapa" {...register("etapa")}>
          {ETAPAS.map((e) => (
            <option key={e} value={e}>
              {ROTULO_ETAPA[e]}
            </option>
          ))}
        </Select>
        <Input aria-label="Minutos" placeholder="min" inputMode="decimal" className="w-24" {...register("minutos", { setValueAs: numeroBR })} />
        <Button type="submit" variant="outline" disabled={pendente}>
          Somar
        </Button>
      </div>
      {errors.minutos && <p className="text-sm text-red-600">{errors.minutos.message}</p>}
      {r.erro && <Alert>{r.erro}</Alert>}
      {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
    </form>
  );
}
