import Link from "next/link";
import { exigirLoja } from "@/lib/dal";
import { Card } from "@/components/ui/card";
import { ModeloForm } from "../modelo-form";

export default async function NovoModeloPage() {
  await exigirLoja();
  return (
    <div className="flex flex-col gap-4">
      <Link href="/modelos" className="text-sm text-muted-foreground">← Modelos</Link>
      <h1 className="text-2xl font-semibold">Novo modelo</h1>
      <Card>
        <ModeloForm />
      </Card>
      <p className="text-sm text-muted-foreground">Depois de criar, você cadastra a receita de cores, a foto, as variações e os produtos.</p>
    </div>
  );
}
