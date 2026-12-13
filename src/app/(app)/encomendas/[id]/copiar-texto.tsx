"use client";

import { useState } from "react";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CopiarTexto({ texto, rotulo = "Copiar texto" }: { texto: string; rotulo?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <pre className="whitespace-pre-wrap rounded-lg bg-muted p-3 text-sm">{texto}</pre>
      <Button
        type="button"
        variant="outline"
        onClick={async () => {
          await navigator.clipboard.writeText(texto);
          setOk(true);
          setTimeout(() => setOk(false), 2000);
        }}
      >
        <Copy className="size-4" /> {ok ? "Copiado!" : rotulo}
      </Button>
    </div>
  );
}
