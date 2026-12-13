"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ROTULO_TIPO, TIPOS_PRODUTO, numeroBR, produtoSchema, type ProdutoInput } from "@/lib/schemas/beads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
import { editarProduto, type Resultado } from "./actions";

export function ProdutoForm({ id, valores, margemPadraoPct }: { id: number; valores: ProdutoInput; margemPadraoPct: number }) {
  const [r, setR] = useState<Resultado>({});
  const [pendente, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProdutoInput>({ resolver: zodResolver(produtoSchema), defaultValues: valores });
  const n = { setValueAs: numeroBR };

  return (
    <form onSubmit={handleSubmit((d) => startTransition(async () => setR(await editarProduto(id, d))))} className="grid gap-3 sm:grid-cols-2" noValidate>
      <input type="hidden" {...register("variacao_id", n)} />
      <Field id="tipo" label="Formato">
        <Select id="tipo" {...register("tipo")}>
          {TIPOS_PRODUTO.map((t) => (
            <option key={t} value={t}>
              {ROTULO_TIPO[t]}
            </option>
          ))}
        </Select>
      </Field>
      <Field id="preco_praticado" label="Preço praticado (R$)" erro={errors.preco_praticado?.message}>
        <Input id="preco_praticado" inputMode="decimal" {...register("preco_praticado", n)} />
      </Field>
      <Field id="margem" label={`Margem desejada (%) · vazio = padrão ${margemPadraoPct}%`} erro={errors.margem_desejada_pct?.message}>
        <Input id="margem" inputMode="decimal" {...register("margem_desejada_pct", n)} />
      </Field>
      <Field id="minutos_extra_un" label="Minutos extras por unidade" erro={errors.minutos_extra_un?.message}>
        <Input id="minutos_extra_un" inputMode="decimal" {...register("minutos_extra_un", n)} />
      </Field>
      <div className="flex flex-col gap-2 sm:col-span-2">
        {r.erro && <Alert>{r.erro}</Alert>}
        {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
        <Button type="submit" disabled={pendente}>
          {pendente ? "Salvando…" : "Salvar produto"}
        </Button>
      </div>
    </form>
  );
}
