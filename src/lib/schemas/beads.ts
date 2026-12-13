import { z } from "zod";

// Converte texto digitado no padrão brasileiro ("1.234,56" ou "12,5") em número.
export function numeroBR(v: unknown): number | undefined {
  if (v === "" || v == null) return undefined;
  if (typeof v === "number") return v;
  const s = String(v).trim();
  const normal = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s;
  const n = Number(normal);
  return Number.isNaN(n) ? NaN : n;
}

const num = (msg = "Informe um número") => z.number({ error: msg }).refine((n) => !Number.isNaN(n), msg);
const textoOpcional = z.string().trim().max(500).optional();
const link = z
  .string()
  .trim()
  .optional()
  .refine((v) => !v || /^https?:\/\/\S+$/i.test(v), "Cole o link completo, começando com https://");

export const TAMANHOS = ["2.6mm", "5mm"] as const;

export const corSchema = z.object({
  nome: z.string().trim().min(1, "Dê um nome para a cor").max(60),
  hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Use o formato #RRGGBB"),
  marca: z.string().trim().min(1, "Informe a marca").max(40),
  codigo_fabricante: textoOpcional,
  tamanho: z.enum(TAMANHOS),
  beads_por_grama: num().positive("Precisa ser maior que zero").optional(),
  estoque_minimo: num().int("Use um número inteiro").min(0),
});
export type CorInput = z.infer<typeof corSchema>;

export const compraBeadSchema = z.object({
  cor_id: num("Escolha a cor").int().positive("Escolha a cor"),
  data: z.iso.date("Data inválida"),
  unidade: z.enum(["beads", "gramas"]),
  quantidade: num().positive("Precisa ser maior que zero"),
  valor_pago: num().min(0, "Não pode ser negativo"),
  fornecedor: textoOpcional,
  link_anuncio: link,
  observacoes: textoOpcional,
});
export type CompraBeadInput = z.infer<typeof compraBeadSchema>;

export const ajusteSchema = z.object({
  qtd: num().int("Use um número inteiro").refine((n) => n !== 0, "Use um valor diferente de zero"),
  obs: z.string().trim().min(3, "Diga o motivo do ajuste").max(200),
});
export type AjusteInput = z.infer<typeof ajusteSchema>;

export const acabamentoSchema = z.object({
  nome: z.string().trim().min(1, "Dê um nome").max(60),
  unidade: z.string().trim().min(1).max(10),
  custo_unitario: num().min(0, "Não pode ser negativo"),
  estoque_minimo: num().int("Use um número inteiro").min(0),
  link_anuncio: link,
});
export type AcabamentoInput = z.infer<typeof acabamentoSchema>;

export const compraAcabamentoSchema = z.object({
  acabamento_id: num("Escolha o acabamento").int().positive("Escolha o acabamento"),
  data: z.iso.date("Data inválida"),
  qtd: num().int("Use um número inteiro").positive("Precisa ser maior que zero"),
  valor_pago: num().min(0, "Não pode ser negativo"),
  link_anuncio: link,
});
export type CompraAcabamentoInput = z.infer<typeof compraAcabamentoSchema>;

export const vazioParaNull = (v: string | undefined) => (v && v.trim() ? v.trim() : null);
