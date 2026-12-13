"use client";

import { useState, useTransition } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Plus, X } from "lucide-react";
import { numeroBR, variacaoSchema, type VariacaoInput } from "@/lib/schemas/beads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
import { salvarVariacao, type Resultado } from "./actions";
import type { CorOpt } from "./receita-editor";

export function VariacaoForm({
  modeloId,
  variacaoId,
  valores,
  coresReceita,
  cores,
}: {
  modeloId: number;
  variacaoId?: number;
  valores?: VariacaoInput;
  coresReceita: CorOpt[];
  cores: CorOpt[];
}) {
  const [r, setR] = useState<Resultado>({});
  const [pendente, startTransition] = useTransition();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VariacaoInput>({
    resolver: zodResolver(variacaoSchema),
    defaultValues: valores ?? { nome: "", trocas: [{ origem: NaN, destino: NaN }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "trocas" });

  const onSubmit = (d: VariacaoInput) =>
    startTransition(async () => {
      const res = await salvarVariacao(modeloId, variacaoId ?? null, d);
      setR(res);
      if (res.ok && !variacaoId) reset({ nome: "", trocas: [{ origem: NaN, destino: NaN }] });
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3" noValidate>
      <Field id={`var-nome-${variacaoId ?? "nova"}`} label="Nome da variação" erro={errors.nome?.message}>
        <Input id={`var-nome-${variacaoId ?? "nova"}`} placeholder="ex.: Shiny" {...register("nome")} />
      </Field>
      <p className="text-sm font-medium">Trocas de cor</p>
      <ul className="flex flex-col gap-2">
        {fields.map((f, i) => (
          <li key={f.id} className="flex items-center gap-2">
            <Select aria-label="Cor original" {...register(`trocas.${i}.origem`, { setValueAs: numeroBR })}>
              <option value="">De…</option>
              {coresReceita.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </Select>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
            <Select aria-label="Nova cor" {...register(`trocas.${i}.destino`, { setValueAs: numeroBR })}>
              <option value="">Para…</option>
              {cores.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome} ({c.tamanho})
                </option>
              ))}
            </Select>
            <button type="button" onClick={() => remove(i)} aria-label="Remover troca" className="p-2 text-muted-foreground">
              <X className="size-4" />
            </button>
          </li>
        ))}
      </ul>
      {(errors.trocas?.root?.message || errors.trocas?.message) && (
        <p className="text-sm text-red-600">{errors.trocas?.root?.message ?? errors.trocas?.message}</p>
      )}
      {Array.isArray(errors.trocas) && errors.trocas.some(Boolean) && (
        <p className="text-sm text-red-600">Escolha as duas cores de cada troca.</p>
      )}
      <p className="text-xs text-muted-foreground">Para inverter duas cores (ex.: rosa ↔ azul), crie duas trocas.</p>
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => append({ origem: NaN, destino: NaN })}>
          <Plus className="size-4" /> Troca
        </Button>
        <Button type="submit" size="sm" disabled={pendente} className="flex-1">
          {pendente ? "Salvando…" : variacaoId ? "Salvar variação" : "Criar variação"}
        </Button>
      </div>
      {r.erro && <Alert>{r.erro}</Alert>}
      {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
    </form>
  );
}
