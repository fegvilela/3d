"use client";

import { useRef, useState, useTransition } from "react";
import { Camera, ImageIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Alert } from "@/components/ui/alert";

// Reduz a foto do celular para no máx. 1200 px em JPEG antes de enviar
async function reduzir(arquivo: File): Promise<Blob> {
  const bmp = await createImageBitmap(arquivo);
  const escala = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * escala);
  canvas.height = Math.round(bmp.height * escala);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((ok, erro) => canvas.toBlob((b) => (b ? ok(b) : erro(new Error("Falha ao converter"))), "image/jpeg", 0.85));
}

export function FotoUpload({
  pasta,
  url,
  salvar,
}: {
  pasta: string; // ex.: "1/modelo/7" (loja/tipo/id)
  url?: string | null;
  salvar: (path: string) => Promise<{ erro?: string }>;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState(url ?? undefined);
  const [erro, setErro] = useState<string>();
  const [pendente, startTransition] = useTransition();

  const enviar = (arquivo: File) =>
    startTransition(async () => {
      setErro(undefined);
      try {
        const blob = await reduzir(arquivo);
        const path = `${pasta}/${Date.now()}.jpg`;
        const supabase = createClient();
        const { error } = await supabase.storage.from("fotos").upload(path, blob, { contentType: "image/jpeg" });
        if (error) throw error;
        const r = await salvar(path);
        if (r.erro) throw new Error(r.erro);
        setPreview(URL.createObjectURL(blob));
      } catch (e) {
        setErro(e instanceof Error ? e.message : "Não foi possível enviar a foto");
      }
    });

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={pendente}
        className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-muted text-muted-foreground"
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Foto" className="size-full object-cover" />
        ) : (
          <ImageIcon className="size-10" />
        )}
        <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-card/90 px-2 py-1 text-xs text-foreground shadow">
          <Camera className="size-3" />
          {pendente ? "Enviando…" : preview ? "Trocar foto" : "Adicionar foto"}
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && enviar(e.target.files[0])}
      />
      {erro && <Alert>{erro}</Alert>}
    </div>
  );
}
