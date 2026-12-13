"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ajusteSchema, numeroBR, type AjusteInput } from "@/lib/schemas/beads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
type Resultado = { erro?: string; ok?: string };

// Usado em cores e acabamentos: recebe a action já com o id
export function AjusteForm({
  acao,
  unidade,
}: {
  acao: (d: AjusteInput) => Promise<Resultado>;
  unidade: string;
}) {
  const [r, setR] = useState<Resultado>({});
  const [pendente, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AjusteInput>({ resolver: zodResolver(ajusteSchema) });

  const onSubmit = (d: AjusteInput) =>
    startTransition(async () => {
      const res = await acao(d);
      setR(res);
      if (res.ok) reset();
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3" noValidate>
      <p className="text-sm text-muted-foreground">
        Use positivo para somar e negativo para tirar (ex.: −50 se derramou ou contou a mais).
      </p>
      <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
        <Field id="ajuste-qtd" label={`Quantidade (${unidade})`} erro={errors.qtd?.message}>
          <Input id="ajuste-qtd" inputMode="numeric" {...register("qtd", { setValueAs: numeroBR })} />
        </Field>
        <Field id="ajuste-obs" label="Motivo" erro={errors.obs?.message}>
          <Input id="ajuste-obs" placeholder="ex.: contagem do estoque" {...register("obs")} />
        </Field>
      </div>
      {r.erro && <Alert>{r.erro}</Alert>}
      {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
      <Button type="submit" variant="outline" disabled={pendente}>
        Registrar ajuste
      </Button>
    </form>
  );
}
