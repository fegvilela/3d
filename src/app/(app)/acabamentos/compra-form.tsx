"use client";

import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { compraAcabamentoSchema, numeroBR, type CompraAcabamentoInput } from "@/lib/schemas/beads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
import { formatBRL } from "@/lib/format";
import { registrarCompraAcabamento, type Resultado } from "./actions";

export function CompraAcabamentoForm({ acabamentoId, hoje, link }: { acabamentoId: number; hoje: string; link?: string }) {
  const [r, setR] = useState<Resultado>({});
  const [pendente, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CompraAcabamentoInput>({
    resolver: zodResolver(compraAcabamentoSchema),
    defaultValues: { acabamento_id: acabamentoId, data: hoje, link_anuncio: link },
  });
  const [qtd, valor] = useWatch({ control, name: ["qtd", "valor_pago"] });
  const unit = qtd > 0 && valor >= 0 ? valor / qtd : null;

  const onSubmit = (d: CompraAcabamentoInput) =>
    startTransition(async () => {
      const res = await registrarCompraAcabamento(d);
      setR(res);
      if (res.ok) reset({ acabamento_id: acabamentoId, data: d.data, link_anuncio: d.link_anuncio });
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
      <Field id="c-data" label="Data" erro={errors.data?.message}>
        <Input id="c-data" type="date" {...register("data")} />
      </Field>
      <Field id="c-qtd" label="Quantidade" erro={errors.qtd?.message}>
        <Input id="c-qtd" inputMode="numeric" {...register("qtd", { setValueAs: numeroBR })} />
      </Field>
      <Field id="c-valor" label="Valor pago (R$)" erro={errors.valor_pago?.message}>
        <Input id="c-valor" inputMode="decimal" placeholder="0,00" {...register("valor_pago", { setValueAs: numeroBR })} />
      </Field>
      <Field id="c-link" label="Link do anúncio (opcional)" erro={errors.link_anuncio?.message}>
        <Input id="c-link" type="url" placeholder="https://" {...register("link_anuncio")} />
      </Field>
      <p className="rounded-lg bg-muted px-3 py-2 text-sm sm:col-span-2">
        {unit != null && !Number.isNaN(unit) ? <>= {formatBRL(unit)} por unidade</> : "Preencha quantidade e valor."}
      </p>
      <div className="flex flex-col gap-2 sm:col-span-2">
        {r.erro && <Alert>{r.erro}</Alert>}
        {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
        <Button type="submit" disabled={pendente}>
          {pendente ? "Salvando…" : "Registrar compra"}
        </Button>
      </div>
    </form>
  );
}
