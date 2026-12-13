import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { getLoja, getSessao } from "@/lib/dal";
import { sair } from "@/app/(auth)/login/actions";
import { LojaForm } from "./loja-form";

export default async function OnboardingPage() {
  const sessao = await getSessao();
  if (await getLoja()) redirect("/");

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Bem-vinda!</h1>
        <p className="text-sm text-muted-foreground">Você entrou como {sessao.email}.</p>
      </div>

      <Card className="flex flex-col gap-4 p-6">
        <h2 className="font-semibold">Criar a loja</h2>
        <LojaForm />
      </Card>

      <Card className="text-sm">
        <h2 className="mb-1 font-semibold">Vai usar a loja de outra pessoa?</h2>
        <p className="text-muted-foreground">
          Peça para a dona da loja te adicionar em <strong>Configurações → Membros</strong> com o e-mail{" "}
          <strong>{sessao.email}</strong>. Depois é só recarregar esta página.
        </p>
      </Card>

      <form action={sair}>
        <button className="text-sm text-muted-foreground underline">Sair</button>
      </form>
    </main>
  );
}
