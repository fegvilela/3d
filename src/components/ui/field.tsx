import { Label } from "./label";

// Rótulo + campo + mensagem de erro (para react-hook-form).
export function Field({
  id,
  label,
  erro,
  children,
}: {
  id: string;
  label: string;
  erro?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {erro && <p className="text-sm text-red-600">{erro}</p>}
    </div>
  );
}
