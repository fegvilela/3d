"use client";

import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { compraBeadSchema, numeroBR, type CompraBeadInput } from "@/lib/schemas/beads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
import { formatBRL, formatNum } from "@/lib/format";
import { registrarCompra, type Resultado } from "./actions";

export type CorOpcao = { id: number; nome: string; marca: string; tamanho: string; beads_por_grama: number };

export function CompraForm({ cores, corId, hoje }: { cores: CorOpcao[]; corId?: number; hoje: string }) {
  const [r, setR] = useState<Resultado>({});
  const [pendente, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CompraBeadInput>({
    resolver: zodResolver(compraBeadSchema),
    defaultValues: { cor_id: corId, data: hoje, unidade: "beads" },
  });

  const [corSel, unidade, qtd, valor] = useWatch({ control, name: ["cor_id", "unidade", "quantidade", "valor_pago"] });
  const cor = cores.find((c) => c.id === corSel);
  const beads =
    qtd && !Number.isNaN(qtd) ? Math.round(unidade === "gramas" ? qtd * (cor?.beads_por_grama ?? 0) : qtd) : 0;
  const porMil = beads > 0 && valor && !Number.isNaN(valor) ? (valor / beads) * 1000 : null;

  const onSubmit = (d: CompraBeadInput) =>
    startTransition(async () => {
      const res = await registrarCompra(d);
      setR(res);
      if (res.ok) reset({ cor_id: d.cor_id, data: d.data, unidade: d.unidade, fornecedor: d.fornecedor, link_anuncio: d.link_anuncio });
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
      <Field id="cor_id" label="Cor" erro={errors.cor_id?.message}>
        <Select id="cor_id" aria-invalid={!!errors.cor_id} {...register("cor_id", { setValueAs: numeroBR })}>
          <option value="">Escolha…</option>
          {cores.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome} · {c.marca} {c.tamanho}
            </option>
          ))}
        </Select>
      </Field>
      <Field id="data" label="Data" erro={errors.data?.message}>
        <Input id="data" type="date" {...register("data")} />
      </Field>
      <Field id="quantidade" label="Quantidade" erro={errors.quantidade?.message}>
        <div className="flex gap-2">
          <Input
            id="quantidade"
            inputMode="decimal"
            aria-invalid={!!errors.quantidade}
            {...register("quantidade", { setValueAs: numeroBR })}
          />
          <Select aria-label="Unidade" className="w-32" {...register("unidade")}>
            <option value="beads">beads</option>
            <option value="gramas">gramas</option>
          </Select>
        </div>
      </Field>
      <Field id="valor_pago" label="Valor pago (R$)" erro={errors.valor_pago?.message}>
        <Input
          id="valor_pago"
          inputMode="decimal"
          placeholder="0,00"
          aria-invalid={!!errors.valor_pago}
          {...register("valor_pago", { setValueAs: numeroBR })}
        />
      </Field>
      <Field id="fornecedor" label="Fornecedor (opcional)">
        <Input id="fornecedor" {...register("fornecedor")} />
      </Field>
      <Field id="link_anuncio" label="Link do anúncio (opcional)" erro={errors.link_anuncio?.message}>
        <Input
          id="link_anuncio"
          type="url"
          placeholder="https://"
          aria-invalid={!!errors.link_anuncio}
          {...register("link_anuncio")}
        />
      </Field>
      <Field id="observacoes" label="Observações (opcional)">
        <Input id="observacoes" {...register("observacoes")} />
      </Field>

      <p className="self-end rounded-lg bg-muted px-3 py-2 text-sm sm:col-span-1">
        {beads > 0 ? (
          <>
            = <strong>{formatNum(beads)} beads</strong>
            {porMil != null && <> · {formatBRL(porMil)} por mil</>}
            {unidade === "gramas" && cor && <> · {formatNum(cor.beads_por_grama)} beads/g</>}
          </>
        ) : (
          "Preencha a quantidade para ver o total de beads."
        )}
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
