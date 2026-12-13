"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { membroSchema, type MembroInput } from "@/lib/schemas/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { adicionarMembro } from "./actions";

export function MembroForm() {
  const [r, setR] = useState<{ erro?: string; ok?: string }>({});
  const [pendente, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MembroInput>({ resolver: zodResolver(membroSchema) });

  const onSubmit = (dados: MembroInput) =>
    startTransition(async () => {
      const res = await adicionarMembro(dados);
      setR(res);
      if (res.ok) reset();
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-2" noValidate>
      <div className="flex gap-2">
        <Input
          type="email"
          placeholder="e-mail da conta já criada"
          aria-label="E-mail do novo membro"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
        <Button type="submit" disabled={pendente}>
          Adicionar
        </Button>
      </div>
      {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
      {r.erro && <Alert>{r.erro}</Alert>}
      {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
    </form>
  );
}
