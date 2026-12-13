"use client";

import { useState, useTransition } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import { numeroBR, receitaSchema, type ReceitaInput } from "@/lib/schemas/beads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import { Swatch } from "@/components/beads/swatch";
import { formatNum } from "@/lib/format";
import { salvarReceita, type Resultado } from "./actions";

export type CorOpt = { id: number; nome: string; hex: string; tamanho: string };

export function ReceitaEditor({ modeloId, cores, itens }: { modeloId: number; cores: CorOpt[]; itens: ReceitaInput["itens"] }) {
  const [r, setR] = useState<Resultado>({});
  const [pendente, startTransition] = useTransition();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ReceitaInput>({ resolver: zodResolver(receitaSchema), defaultValues: { itens } });
  const { fields, append, remove } = useFieldArray({ control, name: "itens" });
  const valores = useWatch({ control, name: "itens" }) ?? [];
  const total = valores.reduce((s, i) => s + (Number.isFinite(i?.qtd) ? i.qtd : 0), 0);
  const corPorId = new Map(cores.map((c) => [c.id, c]));

  const onSubmit = (d: ReceitaInput) => startTransition(async () => setR(await salvarReceita(modeloId, d)));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3" noValidate>
      <ul className="flex flex-col gap-2">
        {fields.map((f, i) => (
          <li key={f.id} className="flex items-center gap-2">
            <Swatch hex={corPorId.get(valores[i]?.cor_id)?.hex ?? null} />
            <Select aria-label="Cor" {...register(`itens.${i}.cor_id`, { setValueAs: numeroBR })}>
              <option value="">Escolha…</option>
              {cores.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome} ({c.tamanho})
                </option>
              ))}
            </Select>
            <Input aria-label="Quantidade" inputMode="numeric" className="w-24" {...register(`itens.${i}.qtd`, { setValueAs: numeroBR })} />
            <button type="button" onClick={() => remove(i)} aria-label="Remover cor" className="p-2 text-muted-foreground">
              <X className="size-4" />
            </button>
          </li>
        ))}
      </ul>
      {errors.itens?.root?.message && <p className="text-sm text-red-600">{errors.itens.root.message}</p>}
      {errors.itens?.message && <p className="text-sm text-red-600">{errors.itens.message}</p>}
      {Array.isArray(errors.itens) && errors.itens.some(Boolean) && (
        <p className="text-sm text-red-600">Confira as linhas: escolha a cor e uma quantidade maior que zero.</p>
      )}
      <div className="flex items-center justify-between">
        <Button type="button" variant="outline" size="sm" onClick={() => append({ cor_id: NaN, qtd: NaN })}>
          <Plus className="size-4" /> Adicionar cor
        </Button>
        <p className="text-sm">
          Total: <strong>{formatNum(total)} beads</strong>
        </p>
      </div>
      {r.erro && <Alert>{r.erro}</Alert>}
      {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
      <Button type="submit" disabled={pendente}>
        {pendente ? "Salvando…" : "Salvar receita"}
      </Button>
    </form>
  );
}
