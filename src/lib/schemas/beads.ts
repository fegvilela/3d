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

// ---------- Etapa (d): produção e configuração ----------
export const STATUS_LOTE = ["planejado", "montando", "passando_ferro", "acabamento", "pronto", "cancelado"] as const;
export const ROTULO_STATUS: Record<(typeof STATUS_LOTE)[number], string> = {
  planejado: "Planejado",
  montando: "Montando",
  passando_ferro: "Passando o ferro",
  acabamento: "Acabamento",
  pronto: "Pronto",
  cancelado: "Cancelado",
};
export const ETAPAS = ["separacao", "montagem", "ferro", "acabamento"] as const;
export const ROTULO_ETAPA: Record<(typeof ETAPAS)[number], string> = {
  separacao: "Separação de cores",
  montagem: "Montagem",
  ferro: "Ferro",
  acabamento: "Acabamento",
};

export const loteSchema = z.object({
  produto_id: num("Escolha o produto").int().positive("Escolha o produto"),
  qtd: num().int("Use um número inteiro").positive("Maior que zero"),
  data: z.iso.date("Data inválida"),
  perc_perda_pct: num().min(0).max(100).optional(),
  encomenda_id: num().int().positive().optional(),
  observacoes: textoOpcional,
});
export type LoteInput = z.infer<typeof loteSchema>;

export const tempoManualSchema = z.object({
  etapa: z.enum(ETAPAS),
  minutos: num().positive("Maior que zero").max(24 * 60, "Mais de 24 h? Confira"),
});
export type TempoManualInput = z.infer<typeof tempoManualSchema>;

const pct = num().min(0).max(100);
export const configSchema = z.object({
  valor_hora: num().min(0),
  perc_perda_pct: pct,
  indireto_tipo: z.enum(["fixo", "percentual"]),
  indireto_valor: num().min(0),
  taxa_venda_pct: pct,
  margem_pct: num().min(0).max(95, "No máximo 95%"),
  divisao_lucro_pct: pct,
  beads_por_grama_5mm: num().positive(),
  beads_por_grama_2_6mm: num().positive(),
});
export type ConfigInput = z.infer<typeof configSchema>;

export const formaPagamentoSchema = z.object({
  nome: z.string().trim().min(1, "Dê um nome").max(40),
  taxa_pct: pct,
  taxa_fixa: num().min(0),
  ativo: z.boolean(),
});
export type FormaPagamentoInput = z.infer<typeof formaPagamentoSchema>;

// ---------- Etapa (e): vendas, feiras, encomendas ----------
export const CANAIS = ["feira", "whatsapp", "instagram", "marketplace", "encomenda"] as const;
export const ROTULO_CANAL: Record<(typeof CANAIS)[number], string> = {
  feira: "Feira",
  whatsapp: "WhatsApp",
  instagram: "Instagram",
  marketplace: "Shopee/ML/Amazon",
  encomenda: "Encomenda",
};

export const vendaSchema = z.object({
  itens: z
    .array(z.object({ produto_id: num().int().positive(), qtd: num().int().positive(), preco_unit: num().min(0, "Preço inválido") }))
    .min(1, "Adicione pelo menos um produto"),
  forma_pagamento_id: num("Escolha a forma de pagamento").int().positive("Escolha a forma de pagamento"),
  canal: z.enum(CANAIS),
  evento_id: num().int().positive().optional(),
});
export type VendaInput = z.infer<typeof vendaSchema>;

export const eventoSchema = z.object({
  nome: z.string().trim().min(1, "Dê um nome").max(80),
  data: z.iso.date("Data inválida"),
  local: textoOpcional,
  taxa_fixa: num().min(0),
  taxa_pct: num().min(0).max(100),
  outros_custos: num().min(0),
  observacoes: textoOpcional,
});
export type EventoInput = z.infer<typeof eventoSchema>;

export const eventoItensSchema = z.object({
  itens: z
    .array(z.object({ produto_id: num("Escolha").int().positive("Escolha"), qtd_levada: num().int().min(0) }))
    .refine((l) => new Set(l.map((i) => i.produto_id)).size === l.length, "Cada produto só uma vez"),
});
export type EventoItensInput = z.infer<typeof eventoItensSchema>;

export const STATUS_ENCOMENDA = ["orcamento", "confirmada", "em_producao", "pronta", "entregue", "cancelada"] as const;
export const ROTULO_STATUS_ENCOMENDA: Record<(typeof STATUS_ENCOMENDA)[number], string> = {
  orcamento: "Orçamento",
  confirmada: "Confirmada",
  em_producao: "Em produção",
  pronta: "Pronta",
  entregue: "Entregue",
  cancelada: "Cancelada",
};

export const encomendaSchema = z.object({
  cliente_nome: z.string().trim().min(1, "Nome do cliente").max(80),
  contato: textoOpcional,
  data_pedido: z.iso.date("Data inválida"),
  prazo: z.iso.date("Data inválida").optional().or(z.literal("")),
  sinal_pago: num().min(0),
  observacoes: textoOpcional,
  itens: z
    .array(
      z
        .object({
          produto_id: num().int().positive().optional(),
          descricao: textoOpcional,
          qtd: num().int().positive("Maior que zero"),
          preco_unit: num().min(0),
        })
        .refine((i) => i.produto_id || i.descricao, "Escolha um produto ou descreva o item"),
    )
    .min(1, "Adicione pelo menos um item"),
});
export type EncomendaInput = z.infer<typeof encomendaSchema>;
