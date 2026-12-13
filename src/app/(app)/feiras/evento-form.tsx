"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { eventoSchema, numeroBR, type EventoInput } from "@/lib/schemas/beads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
import { salvarEvento, type Resultado } from "./actions";

export function EventoForm({ id, valores }: { id?: number; valores: Partial<EventoInput> }) {
  const [r, setR] = useState<Resultado>({});
  const [pendente, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EventoInput>({ resolver: zodResolver(eventoSchema), defaultValues: valores });
  const n = { setValueAs: numeroBR };

  return (
    <form
      onSubmit={handleSubmit((d) => startTransition(async () => setR((await salvarEvento(id ?? null, d)) ?? {})))}
      className="grid gap-3 sm:grid-cols-2"
      noValidate
    >
      <Field id="nome" label="Nome da feira" erro={errors.nome?.message}>
        <Input id="nome" {...register("nome")} />
      </Field>
      <Field id="data" label="Data" erro={errors.data?.message}>
        <Input id="data" type="date" {...register("data")} />
      </Field>
      <Field id="local" label="Local">
        <Input id="local" {...register("local")} />
      </Field>
      <Field id="taxa_fixa" label="Taxa fixa (R$)" erro={errors.taxa_fixa?.message}>
        <Input id="taxa_fixa" inputMode="decimal" {...register("taxa_fixa", n)} />
      </Field>
      <Field id="taxa_pct" label="Taxa sobre vendas (%)" erro={errors.taxa_pct?.message}>
        <Input id="taxa_pct" inputMode="decimal" {...register("taxa_pct", n)} />
      </Field>
      <Field id="outros_custos" label="Outros custos (R$): transporte, comida…" erro={errors.outros_custos?.message}>
        <Input id="outros_custos" inputMode="decimal" {...register("outros_custos", n)} />
      </Field>
      <div className="sm:col-span-2">
        <Field id="observacoes" label="Observações">
          <Input id="observacoes" {...register("observacoes")} />
        </Field>
      </div>
      <div className="flex flex-col gap-2 sm:col-span-2">
        {r.erro && <Alert>{r.erro}</Alert>}
        {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
        <Button type="submit" disabled={pendente}>
          {pendente ? "Salvando…" : id ? "Salvar feira" : "Criar feira"}
        </Button>
      </div>
    </form>
  );
}
