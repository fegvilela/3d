"use client";

import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { corSchema, numeroBR, TAMANHOS, type CorInput } from "@/lib/schemas/beads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
import { criarCor, editarCor, type Resultado } from "./actions";

export function CorForm({ id, valores }: { id?: number; valores?: Partial<CorInput> }) {
  const [r, setR] = useState<Resultado>({});
  const [pendente, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<CorInput>({
    resolver: zodResolver(corSchema),
    defaultValues: { hex: "#D884B8", marca: "Hama", tamanho: "2.6mm", estoque_minimo: 200, ...valores },
  });
  const hex = useWatch({ control, name: "hex" });

  const onSubmit = (d: CorInput) =>
    startTransition(async () => {
      setR({});
      const res = id ? await editarCor(id, d) : await criarCor(d);
      if (res) setR(res);
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
      <Field id="nome" label="Nome" erro={errors.nome?.message}>
        <Input id="nome" aria-invalid={!!errors.nome} {...register("nome")} />
      </Field>
      <Field id="hex" label="Cor" erro={errors.hex?.message}>
        <div className="flex gap-2">
          <input
            type="color"
            aria-label="Escolher cor"
            value={/^#[0-9A-Fa-f]{6}$/.test(hex ?? "") ? hex : "#000000"}
            onChange={(e) => setValue("hex", e.target.value.toUpperCase(), { shouldValidate: true })}
            className="h-11 w-14 shrink-0 cursor-pointer rounded-lg border border-border bg-card p-1"
          />
          <Input id="hex" aria-invalid={!!errors.hex} {...register("hex")} />
        </div>
      </Field>
      <Field id="marca" label="Marca" erro={errors.marca?.message}>
        <Input id="marca" list="marcas" {...register("marca")} />
        <datalist id="marcas">
          <option value="Hama" />
          <option value="Artkal" />
          <option value="Perler" />
        </datalist>
      </Field>
      <Field id="codigo_fabricante" label="Código do fabricante (opcional)">
        <Input id="codigo_fabricante" placeholder="ex.: H18" {...register("codigo_fabricante")} />
      </Field>
      <Field id="tamanho" label="Tamanho" erro={errors.tamanho?.message}>
        <Select id="tamanho" {...register("tamanho")}>
          {TAMANHOS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </Select>
      </Field>
      <Field id="estoque_minimo" label="Estoque mínimo (alerta)" erro={errors.estoque_minimo?.message}>
        <Input
          id="estoque_minimo"
          inputMode="numeric"
          aria-invalid={!!errors.estoque_minimo}
          {...register("estoque_minimo", { setValueAs: numeroBR })}
        />
      </Field>
      <Field id="beads_por_grama" label="Beads por grama (vazio = padrão do tamanho)" erro={errors.beads_por_grama?.message}>
        <Input
          id="beads_por_grama"
          inputMode="decimal"
          aria-invalid={!!errors.beads_por_grama}
          {...register("beads_por_grama", { setValueAs: numeroBR })}
        />
      </Field>
      <div className="flex flex-col gap-2 sm:col-span-2">
        {r.erro && <Alert>{r.erro}</Alert>}
        {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
        <Button type="submit" disabled={pendente}>
          {pendente ? "Salvando…" : id ? "Salvar cor" : "Cadastrar cor"}
        </Button>
      </div>
    </form>
  );
}
