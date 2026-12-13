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

// ---------- Etapa (c): modelos, variações e produtos ----------
export const COMPLEXIDADES = ["baixa", "media", "alta"] as const;
export const TIPOS_PRODUTO = ["ima", "chaveiro", "quadro", "outro"] as const;
export const ROTULO_TIPO: Record<(typeof TIPOS_PRODUTO)[number], string> = {
  ima: "Ímã",
  chaveiro: "Chaveiro",
  quadro: "Quadro",
  outro: "Outro",
};
export const ROTULO_COMPLEXIDADE: Record<(typeof COMPLEXIDADES)[number], string> = {
  baixa: "Baixa",
  media: "Média",
  alta: "Alta",
};

export const modeloSchema = z.object({
  nome: z.string().trim().min(1, "Dê um nome ao modelo").max(80),
  largura: num().int().positive("Maior que zero").optional(),
  altura: num().int().positive("Maior que zero").optional(),
  tipo_placa: textoOpcional,
  complexidade: z.enum(COMPLEXIDADES),
  minutos_estimados_un: num().min(0).optional(),
  observacoes: textoOpcional,
});
export type ModeloInput = z.infer<typeof modeloSchema>;

export const receitaSchema = z.object({
  itens: z
    .array(z.object({ cor_id: num("Escolha a cor").int().positive("Escolha a cor"), qtd: num().int("Inteiro").positive("Maior que zero") }))
    .refine((l) => new Set(l.map((i) => i.cor_id)).size === l.length, "Cada cor só pode aparecer uma vez"),
});
export type ReceitaInput = z.infer<typeof receitaSchema>;

export const variacaoSchema = z.object({
  nome: z.string().trim().min(1, "Dê um nome").max(60),
  trocas: z
    .array(z.object({ origem: num("Escolha a cor").int().positive("Escolha a cor"), destino: num("Escolha a cor").int().positive("Escolha a cor") }))
    .refine((l) => new Set(l.map((t) => t.origem)).size === l.length, "Cada cor de origem só pode aparecer uma vez"),
});
export type VariacaoInput = z.infer<typeof variacaoSchema>;

export const produtoSchema = z.object({
  variacao_id: num("Escolha a variação").int().positive("Escolha a variação"),
  tipo: z.enum(TIPOS_PRODUTO),
  preco_praticado: num().min(0).optional(),
  margem_desejada_pct: num().min(0).max(95, "No máximo 95%").optional(),
  minutos_extra_un: num().min(0),
});
export type ProdutoInput = z.infer<typeof produtoSchema>;

export const produtoAcabamentosSchema = z.object({
  itens: z
    .array(z.object({ acabamento_id: num("Escolha").int().positive("Escolha"), qtd: num().positive("Maior que zero") }))
    .refine((l) => new Set(l.map((i) => i.acabamento_id)).size === l.length, "Cada acabamento só uma vez"),
});
export type ProdutoAcabamentosInput = z.infer<typeof produtoAcabamentosSchema>;
