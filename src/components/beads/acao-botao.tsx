"use client";

import { useState, useTransition } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

// Botão que chama uma server action e mostra o resultado
export function AcaoBotao({
  acao,
  children,
  pendenteTexto = "Aguarde…",
  ...props
}: Omit<ButtonProps, "onClick"> & {
  acao: () => Promise<{ erro?: string; ok?: string } | void>;
  pendenteTexto?: string;
}) {
  const [r, setR] = useState<{ erro?: string; ok?: string }>({});
  const [pendente, startTransition] = useTransition();
  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        disabled={pendente || props.disabled}
        onClick={() => startTransition(async () => setR((await acao()) ?? {}))}
        {...props}
      >
        {pendente ? pendenteTexto : children}
      </Button>
      {r.erro && <Alert>{r.erro}</Alert>}
      {r.ok && <Alert tipo="ok">{r.ok}</Alert>}
    </div>
  );
}
