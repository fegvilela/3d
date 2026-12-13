// Data de hoje no fuso de São Paulo, no formato do input date (AAAA-MM-DD)
export function hojeISO() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

export function formatData(iso: string | null | undefined) {
  if (!iso) return "—";
  // Timestamp (com hora): converte para o dia em São Paulo. Data pura: só reformata.
  if (iso.length > 10) {
    return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo" }).format(new Date(iso));
  }
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

// Data e hora no fuso de São Paulo (para timestamps do banco, que vêm em UTC)
export function formatDataHora(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}
