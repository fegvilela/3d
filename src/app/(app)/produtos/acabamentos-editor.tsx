"use client";

import { useState, useTransition } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import { numeroBR, produtoAcabamentosSchema, type ProdutoAcabamentosInput } from "@/lib/schemas/beads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import { formatBRL } from "@/lib/format";
import { salvarAcabamentosProduto, type Resultado } from "./actions";

export function AcabamentosEditor({
  produtoId,
  opcoes,
  itens,
}: {
  produtoId: number;
  opcoes: { id: number; nome: string; custo_unitario: number }[];
  itens: ProdutoAcabamentosInput["itens"];
}) {
  const [r, setR] = useState<Resultado>({});
  const [pendente, startTransition] = useTransition();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ProdutoAcabamentosInput>({ resolver: zodResolver(produtoAcabamentosSchema), defaultValues: { itens } });
  const { fields, append, remove } = useFieldArray({ control, name: "itens" });

  return (
    <form
      onSubmit={handleSubmit((d) => startTransition(async () => setR(await salvarAcabamentosProduto(produtoId, d))))}
      className="flex flex-col gap-3"
      noValidate
    >
      <ul className="flex flex-col gap-2">
        {fields.map((f, i) => (
          <li key={f.id} className="flex items-center gap-2">
            <Select aria-label="Acabamento" {...register(`itens.${i}.acabamento_id`, { setValueAs: numeroBR })}>
              <option value="">Escolha…</option>
              {opcoes.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.nome} ({formatBRL(o.custo_unitario)})
                </option>
              ))}
            </Select>
            <Input aria-label="Quantidade por unidade" inputMode="decimal" className="w-20" {...register(`itens.${i}.qtd`, { setValueAs: numeroBR })} />
            <button type="button" onClick={() => remove(i)} aria-label="Remover acabamento" className="p-2 text-muted-foreground">
              <X className="size-4" />
            </button>
          </li>
        ))}
      </ul>
      {(errors.itens?.root?.message || errors.itens?.message) && (
        <p className="text-sm text-red-600">{errors.itens?.root?.message ?? errors.itens?.message}</p>
      )}
      {Array.isArray(errors.itens) && errors.itens.some(Boolean) && <p className="text-sm text-red-600">Escolha o acabamento e a quantidade.</p>}
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => append({ acabamento_id: NaN, qtd: 1 })}>
          <Plus className="size-4" /> Acabamento
        </Button>
        <Button type="submit" size="sm" className="flex-1" disabled={pendente}>
          {pendente ? "Salvando…" : "Salvar acabamentos"}
        </Button>
      </div>
      {r.erro && <Alert>{r.erro}</Alert>}
      {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
    </form>
  );
}
