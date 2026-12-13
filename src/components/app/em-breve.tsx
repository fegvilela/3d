import { Card } from "@/components/ui/card";

export function EmBreve({ titulo, etapa }: { titulo: string; etapa: string }) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">{titulo}</h1>
      <Card className="text-sm text-muted-foreground">Esta tela chega na etapa ({etapa}).</Card>
    </div>
  );
}
