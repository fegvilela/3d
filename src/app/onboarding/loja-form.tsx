"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { lojaSchema, type LojaInput } from "@/lib/schemas/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
import { criarLoja } from "./actions";

export function LojaForm() {
  const [erro, setErro] = useState<string>();
  const [pendente, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LojaInput>({
    resolver: zodResolver(lojaSchema),
    defaultValues: { nome: "Magia em Bits", exemplo: true },
  });

  const onSubmit = (dados: LojaInput) =>
    startTransition(async () => {
      const r = await criarLoja(dados);
      if (r?.erro) setErro(r.erro);
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <Field id="nome" label="Nome da loja" erro={errors.nome?.message}>
        <Input id="nome" aria-invalid={!!errors.nome} {...register("nome")} />
      </Field>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" className="mt-1 size-4 accent-primary" {...register("exemplo")} />
        <span>
          Carregar dados de exemplo
          <span className="block text-muted-foreground">
            5 cores Hama Mini, o Lacinho (280 beads), o Lacinho Shiny e 3 produtos.
          </span>
        </span>
      </label>
      {erro && <Alert>{erro}</Alert>}
      <Button type="submit" disabled={pendente}>
        {pendente ? "Criando…" : "Criar loja"}
      </Button>
    </form>
  );
}
