"use client";

import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { configSchema, numeroBR, type ConfigInput } from "@/lib/schemas/beads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
import { salvarConfig } from "./actions";

export function ConfigForm({ valores }: { valores: ConfigInput }) {
  const [r, setR] = useState<{ erro?: string; ok?: string }>({});
  const [pendente, startTransition] = useTransition();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ConfigInput>({ resolver: zodResolver(configSchema), defaultValues: valores });
  const tipo = useWatch({ control, name: "indireto_tipo" });
  const n = { setValueAs: numeroBR };
  const campo = (name: keyof ConfigInput, label: string) => (
    <Field id={name} label={label} erro={errors[name]?.message}>
      <Input id={name} inputMode="decimal" {...register(name, n)} />
    </Field>
  );

  return (
    <form onSubmit={handleSubmit((d) => startTransition(async () => setR(await salvarConfig(d))))} className="grid gap-3 sm:grid-cols-2" noValidate>
      {campo("valor_hora", "Valor da hora (R$)")}
      {campo("perc_perda_pct", "Perda padrão de beads (%)")}
      <Field id="indireto_tipo" label="Custos indiretos (energia, desgaste)">
        <Select id="indireto_tipo" {...register("indireto_tipo")}>
          <option value="percentual">% sobre o custo direto</option>
          <option value="fixo">Valor fixo por unidade (R$)</option>
        </Select>
      </Field>
      {campo("indireto_valor", tipo === "fixo" ? "Indireto por unidade (R$)" : "Indireto (%)")}
      {campo("taxa_venda_pct", "Taxa de venda usada no preço sugerido (%)")}
      {campo("margem_pct", "Margem desejada padrão (%)")}
      {campo("divisao_lucro_pct", "Parte do lucro de quem vende (%)")}
      <div />
      {campo("beads_por_grama_2_6mm", "Beads por grama · 2.6mm")}
      {campo("beads_por_grama_5mm", "Beads por grama · 5mm")}
      <p className="text-xs text-muted-foreground sm:col-span-2">
        Dica: pese 100 beads de cada tamanho na balança e divida 100 pelo peso em gramas.
      </p>
      <div className="flex flex-col gap-2 sm:col-span-2">
        {r.erro && <Alert>{r.erro}</Alert>}
        {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
        <Button type="submit" disabled={pendente}>
          {pendente ? "Salvando…" : "Salvar configurações"}
        </Button>
      </div>
    </form>
  );
}
