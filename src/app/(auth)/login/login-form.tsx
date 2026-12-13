"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@/lib/schemas/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
import { criarConta, entrar, type Resultado } from "./actions";

export function LoginForm() {
  const [modo, setModo] = useState<"entrar" | "criar">("entrar");
  const [resultado, setResultado] = useState<Resultado>({});
  const [pendente, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = (dados: LoginInput) =>
    startTransition(async () => {
      setResultado({});
      const r = modo === "entrar" ? await entrar(dados) : await criarConta(dados);
      if (r) setResultado(r);
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <div className="grid grid-cols-2 rounded-lg bg-muted p-1 text-sm">
        {(["entrar", "criar"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setModo(m)}
            className={`rounded-md py-2 font-medium ${modo === m ? "bg-card shadow-sm" : "text-muted-foreground"}`}
          >
            {m === "entrar" ? "Entrar" : "Criar conta"}
          </button>
        ))}
      </div>

      <Field id="email" label="E-mail" erro={errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
      </Field>
      <Field id="senha" label="Senha" erro={errors.senha?.message}>
        <Input
          id="senha"
          type="password"
          autoComplete={modo === "entrar" ? "current-password" : "new-password"}
          aria-invalid={!!errors.senha}
          {...register("senha")}
        />
      </Field>

      {resultado.erro && <Alert>{resultado.erro}</Alert>}
      {resultado.ok && <Alert tipo="ok">{resultado.ok}</Alert>}

      <Button type="submit" disabled={pendente}>
        {pendente ? "Aguarde…" : modo === "entrar" ? "Entrar" : "Criar conta"}
      </Button>
    </form>
  );
}
