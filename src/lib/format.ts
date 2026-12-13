const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const num = new Intl.NumberFormat("pt-BR");
const pct = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 1 });

export const formatBRL = (v: number | null | undefined) => (v == null ? "—" : brl.format(v));
export const formatNum = (v: number | null | undefined) => (v == null ? "—" : num.format(v));
export const formatPct = (v: number | null | undefined) => (v == null ? "—" : pct.format(v));
