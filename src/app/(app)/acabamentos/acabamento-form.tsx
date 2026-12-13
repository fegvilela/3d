"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { acabamentoSchema, numeroBR, type AcabamentoInput } from "@/lib/schemas/beads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
import { salvarAcabamento, type Resultado } from "./actions";

export function AcabamentoForm({ id, valores }: { id?: number; valores?: Partial<AcabamentoInput> }) {
  const [r, setR] = useState<Resultado>({});
  const [pendente, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AcabamentoInput>({
    resolver: zodResolver(acabamentoSchema),
    defaultValues: { unidade: "un", custo_unitario: 0, estoque_minimo: 10, ...valores },
  });

  const onSubmit = (d: AcabamentoInput) =>
    startTransition(async () => {
      setR({});
      const res = await salvarAcabamento(id ?? null, d);
      if (res) setR(res);
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
      <Field id="nome" label="Nome" erro={errors.nome?.message}>
        <Input id="nome" placeholder="ex.: Argola de chaveiro" aria-invalid={!!errors.nome} {...register("nome")} />
      </Field>
      <Field id="unidade" label="Unidade" erro={errors.unidade?.message}>
        <Input id="unidade" {...register("unidade")} />
      </Field>
      <Field id="custo_unitario" label="Custo unitário (R$)" erro={errors.custo_unitario?.message}>
        <Input id="custo_unitario" inputMode="decimal" {...register("custo_unitario", { setValueAs: numeroBR })} />
      </Field>
      <Field id="estoque_minimo" label="Estoque mínimo (alerta)" erro={errors.estoque_minimo?.message}>
        <Input id="estoque_minimo" inputMode="numeric" {...register("estoque_minimo", { setValueAs: numeroBR })} />
      </Field>
      <div className="sm:col-span-2">
        <Field id="link_anuncio" label="Link do anúncio (opcional)" erro={errors.link_anuncio?.message}>
          <Input id="link_anuncio" type="url" placeholder="https://" {...register("link_anuncio")} />
        </Field>
      </div>
      <p className="text-xs text-muted-foreground sm:col-span-2">
        Depois da primeira compra, o custo unitário passa a ser a média ponderada das compras.
      </p>
      <div className="flex flex-col gap-2 sm:col-span-2">
        {r.erro && <Alert>{r.erro}</Alert>}
        {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
        <Button type="submit" disabled={pendente}>
          {pendente ? "Salvando…" : id ? "Salvar" : "Cadastrar acabamento"}
        </Button>
      </div>
    </form>
  );
}
