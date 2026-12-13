"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { formaPagamentoSchema, numeroBR, type FormaPagamentoInput } from "@/lib/schemas/beads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { salvarFormaPagamento } from "./actions";

export function FormaForm({ id, valores }: { id?: number; valores?: FormaPagamentoInput }) {
  const [r, setR] = useState<{ erro?: string; ok?: string }>({});
  const [pendente, startTransition] = useTransition();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormaPagamentoInput>({
    resolver: zodResolver(formaPagamentoSchema),
    defaultValues: valores ?? { nome: "", taxa_pct: 0, taxa_fixa: 0, ativo: true },
  });
  const n = { setValueAs: numeroBR };
  const erro = errors.nome?.message ?? errors.taxa_pct?.message ?? errors.taxa_fixa?.message ?? r.erro;

  return (
    <form
      onSubmit={handleSubmit((d) =>
        startTransition(async () => {
          const res = await salvarFormaPagamento(id ?? null, d);
          setR(res);
          if (res.ok && !id) reset();
        }),
      )}
      className="flex flex-col gap-1"
      noValidate
    >
      <div className="grid grid-cols-[1fr_4.5rem_4.5rem_auto_auto] items-center gap-2">
        <Input aria-label="Nome" placeholder="Nova forma" {...register("nome")} />
        <Input aria-label="Taxa %" inputMode="decimal" {...register("taxa_pct", n)} />
        <Input aria-label="Taxa fixa R$" inputMode="decimal" {...register("taxa_fixa", n)} />
        <label className="flex items-center gap-1 text-xs">
          <input type="checkbox" className="accent-primary" {...register("ativo")} /> ativa
        </label>
        <Button type="submit" size="sm" variant="outline" disabled={pendente}>
          {id ? "Salvar" : "Adicionar"}
        </Button>
      </div>
      {erro && <p className="text-xs text-red-600">{erro}</p>}
      {r.ok && <p className="text-xs text-emerald-700">{r.ok}</p>}
    </form>
  );
}
