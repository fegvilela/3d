"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { exigirLoja } from "@/lib/dal";
import { vazioParaNull } from "@/lib/schemas/beads";

export type Resultado = { erro?: string; ok?: string };

function revalidar() {
  revalidatePath("/acertos");
  revalidatePath("/vender");
  revalidatePath("/");
}

export async function fecharAcerto(obs: string): Promise<Resultado> {
  await exigirLoja();
  const { error } = await (await createClient()).schema("beads").rpc("fechar_acerto", { p_obs: vazioParaNull(obs) ?? undefined });
  if (error) return { erro: error.message };
  revalidar();
  return { ok: "Acerto registrado. As próximas vendas entram no novo acerto." };
}

export async function desfazerAcerto(id: number): Promise<Resultado> {
  await exigirLoja();
  const { error } = await (await createClient()).schema("beads").rpc("desfazer_acerto", { p_acerto_id: id });
  if (error) return { erro: error.message };
  revalidar();
  return { ok: "Acerto desfeito: as vendas voltaram para o acerto em aberto." };
}
