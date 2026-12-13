import { formatBRL, formatNum, formatPct } from "@/lib/format";

type Linha = {
  total_beads: number | null;
  custo_material: number | null;
  custo_acabamento: number | null;
  custo_mao_obra: number | null;
  custo_indireto: number | null;
  custo_total: number | null;
  minutos_un: number | null;
  tempo_real: boolean | null;
  margem_desejada: number | null;
  taxa_venda_padrao: number | null;
  preco_sugerido: number | null;
  preco_praticado: number | null;
  lucro_un: number | null;
  margem_real: number | null;
  lucro_por_hora: number | null;
};

// Resumo de precificação a partir de beads.v_produto_preco
export function ResumoPreco({ p }: { p: Linha }) {
  const item = (rotulo: string, valor: string, nota?: string, forte = false) => (
    <div className={`flex justify-between gap-4 py-1.5 ${forte ? "font-semibold" : ""}`}>
      <span>
        {rotulo}
        {nota && <span className="block text-xs font-normal text-muted-foreground">{nota}</span>}
      </span>
      <span className="text-right">{valor}</span>
    </div>
  );
  const margemOk = p.margem_real != null && p.margem_desejada != null && p.margem_real >= p.margem_desejada;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="divide-y divide-border text-sm">
        {item("Material", formatBRL(p.custo_material), `${formatNum(p.total_beads)} beads, com perda`)}
        {item("Acabamento", formatBRL(p.custo_acabamento))}
        {item("Mão de obra", formatBRL(p.custo_mao_obra), `${formatNum(Math.round(Number(p.minutos_un) * 10) / 10)} min/un · ${p.tempo_real ? "média real dos lotes" : "estimativa"}`)}
        {item("Indiretos", formatBRL(p.custo_indireto))}
        {item("Custo total por unidade", formatBRL(p.custo_total), undefined, true)}
      </div>
      <div className="divide-y divide-border text-sm">
        {item("Preço sugerido", formatBRL(p.preco_sugerido), `margem ${formatPct(p.margem_desejada)} + taxa ${formatPct(p.taxa_venda_padrao)}`, true)}
        {item("Preço praticado", formatBRL(p.preco_praticado))}
        {item("Lucro por unidade", formatBRL(p.lucro_un), "depois da taxa de venda")}
        <div className="flex justify-between gap-4 py-1.5">
          <span>Margem real</span>
          <span className={p.margem_real == null ? "" : margemOk ? "text-emerald-700" : "text-accent"}>{formatPct(p.margem_real)}</span>
        </div>
        {item("Lucro por hora trabalhada", formatBRL(p.lucro_por_hora))}
      </div>
    </div>
  );
}
