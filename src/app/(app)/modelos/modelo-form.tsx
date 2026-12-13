"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { COMPLEXIDADES, ROTULO_COMPLEXIDADE, modeloSchema, numeroBR, type ModeloInput } from "@/lib/schemas/beads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
import { salvarModelo, type Resultado } from "./actions";

export function ModeloForm({ id, valores }: { id?: number; valores?: Partial<ModeloInput> }) {
  const [r, setR] = useState<Resultado>({});
  const [pendente, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ModeloInput>({ resolver: zodResolver(modeloSchema), defaultValues: { complexidade: "media", ...valores } });

  const onSubmit = (d: ModeloInput) =>
    startTransition(async () => {
      setR({});
      const res = await salvarModelo(id ?? null, d);
      if (res) setR(res);
    });

  const n = { setValueAs: numeroBR };
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
      <div className="sm:col-span-2">
        <Field id="nome" label="Nome" erro={errors.nome?.message}>
          <Input id="nome" aria-invalid={!!errors.nome} {...register("nome")} />
        </Field>
      </div>
      <Field id="largura" label="Largura (beads)" erro={errors.largura?.message}>
        <Input id="largura" inputMode="numeric" {...register("largura", n)} />
      </Field>
      <Field id="altura" label="Altura (beads)" erro={errors.altura?.message}>
        <Input id="altura" inputMode="numeric" {...register("altura", n)} />
      </Field>
      <Field id="tipo_placa" label="Placa / pegboard">
        <Input id="tipo_placa" placeholder="ex.: Quadrada Mini" list="placas" {...register("tipo_placa")} />
        <datalist id="placas">
          <option value="Quadrada Mini" />
          <option value="Quadrada grande 29x29" />
          <option value="Redonda" />
          <option value="Hexagonal" />
        </datalist>
      </Field>
      <Field id="complexidade" label="Complexidade">
        <Select id="complexidade" {...register("complexidade")}>
          {COMPLEXIDADES.map((c) => (
            <option key={c} value={c}>
              {ROTULO_COMPLEXIDADE[c]}
            </option>
          ))}
        </Select>
      </Field>
      <Field id="minutos_estimados_un" label="Minutos por unidade (estimativa)" erro={errors.minutos_estimados_un?.message}>
        <Input id="minutos_estimados_un" inputMode="decimal" {...register("minutos_estimados_un", n)} />
      </Field>
      <div className="sm:col-span-2">
        <Field id="observacoes" label="Observações">
          <Textarea id="observacoes" {...register("observacoes")} />
        </Field>
      </div>
      <p className="text-xs text-muted-foreground sm:col-span-2">
        A estimativa de minutos é usada no preço até existir um lote pronto; depois vale a média real.
      </p>
      <div className="flex flex-col gap-2 sm:col-span-2">
        {r.erro && <Alert>{r.erro}</Alert>}
        {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
        <Button type="submit" disabled={pendente}>
          {pendente ? "Salvando…" : id ? "Salvar" : "Criar modelo"}
        </Button>
      </div>
    </form>
  );
}
