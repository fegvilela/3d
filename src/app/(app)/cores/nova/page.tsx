import { exigirLoja } from "@/lib/dal";
import { Card } from "@/components/ui/card";
import { CorForm } from "../cor-form";

export default async function NovaCorPage() {
  await exigirLoja();
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Nova cor</h1>
      <Card>
        <CorForm />
      </Card>
    </div>
  );
}
