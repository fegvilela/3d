"use client";

import { useState, useTransition } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { encomendaSchema, numeroBR, type EncomendaInput } from "@/lib/schemas/beads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
import { formatBRL } from "@/lib/format";
import { salvarEncomenda, type Resultado } from "./actions";

export function EncomendaForm({
  id,
  produtos,
  valores,
}: {
  id?: number;
  produtos: { id: number; nome: string; preco: number }[];
  valores: Partial<EncomendaInput>;
}) {
  const [r, setR] = useState<Resultado>({});
  const [pendente, startTransition] = useTransition();
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<EncomendaInput>({ resolver: zodResolver(encomendaSchema), defaultValues: valores });
  const { fields, append, remove } = useFieldArray({ control, name: "itens" });
  const itens = useWatch({ control, name: "itens" }) ?? [];
  const total = itens.reduce((s, i) => s + (numeroBR(i?.qtd) || 0) * (numeroBR(i?.preco_unit) || 0), 0);
  const n = { setValueAs: numeroBR };

  return (
    <form
      onSubmit={handleSubmit((d) => startTransition(async () => setR((await salvarEncomenda(id ?? null, d)) ?? {})))}
      className="flex flex-col gap-3"
      noValidate
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Field id="cliente_nome" label="Cliente" erro={errors.cliente_nome?.message}>
          <Input id="cliente_nome" {...register("cliente_nome")} />
        </Field>
        <Field id="contato" label="Contato (WhatsApp ou @instagram)">
          <Input id="contato" {...register("contato")} />
        </Field>
        <Field id="data_pedido" label="Data do pedido" erro={errors.data_pedido?.message}>
          <Input id="data_pedido" type="date" {...register("data_pedido")} />
        </Field>
        <Field id="prazo" label="Prazo de entrega" erro={errors.prazo?.message}>
          <Input id="prazo" type="date" {...register("prazo")} />
        </Field>
        <Field id="sinal_pago" label="Sinal pago (R$)" erro={errors.sinal_pago?.message}>
          <Input id="sinal_pago" inputMode="decimal" {...register("sinal_pago", n)} />
        </Field>
        <Field id="observacoes" label="Observações">
          <Input id="observacoes" {...register("observacoes")} />
        </Field>
      </div>

      <h3 className="font-medium">Itens</h3>
      {fields.map((f, i) => (
        <div key={f.id} className="grid grid-cols-[1fr_auto] gap-2 rounded-lg border border-border p-3 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]">
          <Field id={`itens.${i}.produto_id`} label="Produto" erro={errors.itens?.[i]?.message ?? errors.itens?.[i]?.root?.message}>
            <Select
              id={`itens.${i}.produto_id`}
              {...register(`itens.${i}.produto_id`, {
                setValueAs: numeroBR,
                onChange: (e) => {
                  const p = produtos.find((x) => x.id === Number(e.target.value));
                  if (p) setValue(`itens.${i}.preco_unit`, p.preco);
                },
              })}
            >
              <option value="">Personalizado (descrever)</option>
              {produtos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
            </Select>
          </Field>
          <div className="row-span-2 flex items-end sm:order-last sm:row-span-1">
            <Button type="button" variant="ghost" size="sm" aria-label={`Remover item ${i + 1}`} onClick={() => remove(i)}>
              <Trash2 className="size-4" />
            </Button>
          </div>
          <Field id={`itens.${i}.descricao`} label="Descrição">
            <Input id={`itens.${i}.descricao`} {...register(`itens.${i}.descricao`)} />
          </Field>
          <Field id={`itens.${i}.qtd`} label="Qtd" erro={errors.itens?.[i]?.qtd?.message}>
            <Input id={`itens.${i}.qtd`} inputMode="numeric" {...register(`itens.${i}.qtd`, n)} />
          </Field>
          <Field id={`itens.${i}.preco_unit`} label="Preço un. (R$)" erro={errors.itens?.[i]?.preco_unit?.message}>
            <Input id={`itens.${i}.preco_unit`} inputMode="decimal" {...register(`itens.${i}.preco_unit`, n)} />
          </Field>
        </div>
      ))}
      {errors.itens?.message && <p className="text-sm text-red-600">{errors.itens.message}</p>}
      {errors.itens?.root?.message && <p className="text-sm text-red-600">{errors.itens.root.message}</p>}
      <Button type="button" variant="outline" onClick={() => append({ qtd: 1, preco_unit: 0 } as EncomendaInput["itens"][number])}>
        <Plus className="size-4" /> Adicionar item
      </Button>
      <p className="text-right font-medium">Total: {formatBRL(total)}</p>

      {r.erro && <Alert>{r.erro}</Alert>}
      {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
      <Button type="submit" disabled={pendente}>
        {pendente ? "Salvando…" : id ? "Salvar encomenda" : "Criar encomenda"}
      </Button>
    </form>
  );
}
