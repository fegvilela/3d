import { formatBRL } from "@/lib/format";

const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export const rotuloMes = (iso: string) => {
  const [a, m] = iso.split("-");
  return `${MES[Number(m) - 1]}/${a.slice(2)}`;
};

// Barras verticais de uma série só (sem legenda). Tooltip ao passar o dedo/mouse na coluna inteira.
export function BarrasMes({ dados, titulo }: { dados: { mes: string; valor: number; detalhe: string }[]; titulo: string }) {
  const max = Math.max(...dados.map((d) => d.valor), 1);
  return (
    <figure className="flex flex-col gap-2" aria-label={titulo}>
      <div className="flex h-40 items-end gap-1 border-b border-border">
        {dados.map((d, i) => (
          <div key={d.mes} className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end" tabIndex={0}>
            <span
              className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded-md border border-border bg-card px-2 py-1 text-xs shadow group-hover:block group-focus:block ${i >= dados.length / 2 ? "right-0" : "left-0"}`}
            >
              <strong>{rotuloMes(d.mes)}</strong> · {d.detalhe}
            </span>
            <div
              className="w-full max-w-10 rounded-t bg-primary group-hover:bg-primary/80"
              style={{ height: `${Math.max((d.valor / max) * 100, d.valor > 0 ? 2 : 0)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="flex gap-1 text-[11px] text-muted-foreground">
        {dados.map((d) => (
          <span key={d.mes} className="min-w-0 flex-1 text-center">
            {MES[Number(d.mes.slice(5, 7)) - 1]}
          </span>
        ))}
      </div>
      <figcaption className="sr-only">
        {dados.map((d) => `${rotuloMes(d.mes)}: ${formatBRL(d.valor)}`).join("; ")}
      </figcaption>
    </figure>
  );
}
