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
import { criarProduto, type Resultado } from "./actions";

export function ProdutoNovoForm({ modeloId, variacoes }: { modeloId: number; variacoes: { id: number; nome: string }[] }) {
  const [r, setR] = useState<Resultado>({});
  const [pendente, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProdutoInput>({
    resolver: zodResolver(produtoSchema),
    defaultValues: { variacao_id: variacoes[0]?.id, tipo: "ima", minutos_extra_un: 0 },
  });
  const onSubmit = (d: ProdutoInput) =>
    startTransition(async () => {
      const res = await criarProduto(modeloId, d);
      if (res) setR(res);
    });
  const n = { setValueAs: numeroBR };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3 sm:grid-cols-2" noValidate>
      <Field id="p-variacao" label="Variação" erro={errors.variacao_id?.message}>
        <Select id="p-variacao" {...register("variacao_id", n)}>
          {variacoes.map((v) => (
            <option key={v.id} value={v.id}>
              {v.nome}
            </option>
          ))}
        </Select>
      </Field>
      <Field id="p-tipo" label="Formato">
        <Select id="p-tipo" {...register("tipo")}>
          {TIPOS_PRODUTO.map((t) => (
            <option key={t} value={t}>
              {ROTULO_TIPO[t]}
            </option>
          ))}
        </Select>
      </Field>
      <Field id="p-preco" label="Preço praticado (R$, opcional)" erro={errors.preco_praticado?.message}>
        <Input id="p-preco" inputMode="decimal" {...register("preco_praticado", n)} />
      </Field>
      <Field id="p-extra" label="Minutos extras por unidade" erro={errors.minutos_extra_un?.message}>
        <Input id="p-extra" inputMode="decimal" {...register("minutos_extra_un", n)} />
      </Field>
      <div className="flex flex-col gap-2 sm:col-span-2">
        {r.erro && <Alert>{r.erro}</Alert>}
        <Button type="submit" disabled={pendente}>
          {pendente ? "Criando…" : "Criar produto"}
        </Button>
      </div>
    </form>
  );
}
