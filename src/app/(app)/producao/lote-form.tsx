"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loteSchema, numeroBR, type LoteInput } from "@/lib/schemas/beads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
import { salvarLote, type Resultado } from "./actions";

export function LoteForm({
  id,
  produtos,
  encomendas = [],
  valores,
  perdaPadraoPct,
}: {
  id?: number;
  produtos: { id: number; nome: string }[];
  encomendas?: { id: number; nome: string }[];
  valores: Partial<LoteInput>;
  perdaPadraoPct: number;
}) {
  const [r, setR] = useState<Resultado>({});
  const [pendente, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoteInput>({ resolver: zodResolver(loteSchema), defaultValues: valores });
  const n = { setValueAs: numeroBR };

  return (
    <form
      onSubmit={handleSubmit((d) =>
        startTransition(async () => {
          const res = await salvarLote(id ?? null, d);
          if (res) setR(res);
        }),
      )}
      className="grid gap-3 sm:grid-cols-2"
      noValidate
    >
      <Field id="produto_id" label="Produto" erro={errors.produto_id?.message}>
        <Select id="produto_id" {...register("produto_id", n)} disabled={!!id}>
          <option value="">Escolha…</option>
          {produtos.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nome}
            </option>
          ))}
        </Select>
      </Field>
      <Field id="qtd" label="Quantidade" erro={errors.qtd?.message}>
        <Input id="qtd" inputMode="numeric" {...register("qtd", n)} />
      </Field>
      <Field id="data" label="Data" erro={errors.data?.message}>
        <Input id="data" type="date" {...register("data")} />
      </Field>
      <Field id="perc_perda_pct" label={`Perda (%) · vazio = padrão ${perdaPadraoPct}%`} erro={errors.perc_perda_pct?.message}>
        <Input id="perc_perda_pct" inputMode="decimal" {...register("perc_perda_pct", n)} />
      </Field>
      {encomendas.length > 0 && (
        <Field id="encomenda_id" label="Encomenda (opcional)">
          <Select id="encomenda_id" {...register("encomenda_id", n)}>
            <option value="">Nenhuma (estoque)</option>
            {encomendas.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nome}
              </option>
            ))}
          </Select>
        </Field>
      )}
      <Field id="observacoes" label="Observações">
        <Input id="observacoes" {...register("observacoes")} />
      </Field>
      <div className="flex flex-col gap-2 sm:col-span-2">
        {r.erro && <Alert>{r.erro}</Alert>}
        {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
        <Button type="submit" disabled={pendente}>
          {pendente ? "Salvando…" : id ? "Salvar lote" : "Criar lote"}
        </Button>
      </div>
    </form>
  );
}
