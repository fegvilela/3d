
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "beads": {
          Tables: {
            "acabamento": {
                  Row: {
                    "custo_unitario": number,"estoque_minimo": number,"id": number,"link_anuncio": string | null,"loja_id": number,"nome": string,"unidade": string
                  }
                  ComputedFields: never
                  Insert: {
                    "custo_unitario"?: number,"estoque_minimo"?: number,"id"?: never,"link_anuncio"?: string | null,"loja_id"?: number,"nome": string,"unidade"?: string
                  }
                  Update: {
                    "custo_unitario"?: number,"estoque_minimo"?: number,"id"?: never,"link_anuncio"?: string | null,"loja_id"?: number,"nome"?: string,"unidade"?: string
                  }
                  Relationships: [
                    
                  ]
                },"compra_bead": {
                  Row: {
                    "cor_id": number,"data": string,"fornecedor": string | null,"id": number,"link_anuncio": string | null,"loja_id": number,"observacoes": string | null,"peso_g": number | null,"qtd_beads": number,"valor_pago": number
                  }
                  ComputedFields: never
                  Insert: {
                    "cor_id": number,"data"?: string,"fornecedor"?: string | null,"id"?: never,"link_anuncio"?: string | null,"loja_id"?: number,"observacoes"?: string | null,"peso_g"?: number | null,"qtd_beads": number,"valor_pago": number
                  }
                  Update: {
                    "cor_id"?: number,"data"?: string,"fornecedor"?: string | null,"id"?: never,"link_anuncio"?: string | null,"loja_id"?: number,"observacoes"?: string | null,"peso_g"?: number | null,"qtd_beads"?: number,"valor_pago"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "compra_bead_cor_id_fkey"
      columns: ["cor_id"]
isOneToOne: false
      referencedRelation: "cor"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "compra_bead_cor_id_fkey"
      columns: ["cor_id"]
isOneToOne: false
      referencedRelation: "v_cor_estoque"
      referencedColumns: ["cor_id"]
    }
                  ]
                },"configuracao": {
                  Row: {
                    "atualizado_em": string,"beads_por_grama_2_6mm": number,"beads_por_grama_5mm": number,"indireto_tipo": string,"indireto_valor": number,"loja_id": number,"margem_padrao": number,"perc_perda_padrao": number,"taxa_venda_padrao": number,"valor_hora": number
                  }
                  ComputedFields: never
                  Insert: {
                    "atualizado_em"?: string,"beads_por_grama_2_6mm"?: number,"beads_por_grama_5mm"?: number,"indireto_tipo"?: string,"indireto_valor"?: number,"loja_id": number,"margem_padrao"?: number,"perc_perda_padrao"?: number,"taxa_venda_padrao"?: number,"valor_hora"?: number
                  }
                  Update: {
                    "atualizado_em"?: string,"beads_por_grama_2_6mm"?: number,"beads_por_grama_5mm"?: number,"indireto_tipo"?: string,"indireto_valor"?: number,"loja_id"?: number,"margem_padrao"?: number,"perc_perda_padrao"?: number,"taxa_venda_padrao"?: number,"valor_hora"?: number
                  }
                  Relationships: [
                    
                  ]
                },"cor": {
                  Row: {
                    "ativo": boolean,"beads_por_grama": number | null,"codigo_fabricante": string | null,"criado_em": string,"estoque_minimo": number,"hex": string,"id": number,"loja_id": number,"marca": string,"nome": string,"tamanho": Database["beads"]['Enums']["tamanho_bead"]
                  }
                  ComputedFields: never
                  Insert: {
                    "ativo"?: boolean,"beads_por_grama"?: number | null,"codigo_fabricante"?: string | null,"criado_em"?: string,"estoque_minimo"?: number,"hex": string,"id"?: never,"loja_id"?: number,"marca"?: string,"nome": string,"tamanho"?: Database["beads"]['Enums']["tamanho_bead"]
                  }
                  Update: {
                    "ativo"?: boolean,"beads_por_grama"?: number | null,"codigo_fabricante"?: string | null,"criado_em"?: string,"estoque_minimo"?: number,"hex"?: string,"id"?: never,"loja_id"?: number,"marca"?: string,"nome"?: string,"tamanho"?: Database["beads"]['Enums']["tamanho_bead"]
                  }
                  Relationships: [
                    
                  ]
                },"encomenda": {
                  Row: {
                    "cliente_nome": string,"contato": string | null,"data_pedido": string,"id": number,"loja_id": number,"observacoes": string | null,"prazo": string | null,"sinal_pago": number,"status": Database["beads"]['Enums']["status_encomenda"],"valor_total": number
                  }
                  ComputedFields: never
                  Insert: {
                    "cliente_nome": string,"contato"?: string | null,"data_pedido"?: string,"id"?: never,"loja_id"?: number,"observacoes"?: string | null,"prazo"?: string | null,"sinal_pago"?: number,"status"?: Database["beads"]['Enums']["status_encomenda"],"valor_total"?: number
                  }
                  Update: {
                    "cliente_nome"?: string,"contato"?: string | null,"data_pedido"?: string,"id"?: never,"loja_id"?: number,"observacoes"?: string | null,"prazo"?: string | null,"sinal_pago"?: number,"status"?: Database["beads"]['Enums']["status_encomenda"],"valor_total"?: number
                  }
                  Relationships: [
                    
                  ]
                },"encomenda_item": {
                  Row: {
                    "descricao": string | null,"encomenda_id": number,"id": number,"loja_id": number,"preco_unit": number,"produto_id": number | null,"qtd": number
                  }
                  ComputedFields: never
                  Insert: {
                    "descricao"?: string | null,"encomenda_id": number,"id"?: never,"loja_id"?: number,"preco_unit": number,"produto_id"?: number | null,"qtd": number
                  }
                  Update: {
                    "descricao"?: string | null,"encomenda_id"?: number,"id"?: never,"loja_id"?: number,"preco_unit"?: number,"produto_id"?: number | null,"qtd"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "encomenda_item_encomenda_id_fkey"
      columns: ["encomenda_id"]
isOneToOne: false
      referencedRelation: "encomenda"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "encomenda_item_encomenda_id_fkey"
      columns: ["encomenda_id"]
isOneToOne: false
      referencedRelation: "v_encomenda_resumo"
      referencedColumns: ["encomenda_id"]
    },{
      foreignKeyName: "encomenda_item_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "produto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "encomenda_item_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_desempenho"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "encomenda_item_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_estoque"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "encomenda_item_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_preco"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "encomenda_item_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_ranking"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "encomenda_item_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_tempo"
      referencedColumns: ["produto_id"]
    }
                  ]
                },"evento_item": {
                  Row: {
                    "evento_id": number,"loja_id": number,"produto_id": number,"qtd_levada": number
                  }
                  ComputedFields: never
                  Insert: {
                    "evento_id": number,"loja_id"?: number,"produto_id": number,"qtd_levada": number
                  }
                  Update: {
                    "evento_id"?: number,"loja_id"?: number,"produto_id"?: number,"qtd_levada"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "evento_item_evento_id_fkey"
      columns: ["evento_id"]
isOneToOne: false
      referencedRelation: "v_evento_resultado"
      referencedColumns: ["evento_id"]
    },{
      foreignKeyName: "evento_item_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "produto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "evento_item_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_desempenho"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "evento_item_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_estoque"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "evento_item_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_preco"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "evento_item_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_ranking"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "evento_item_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_tempo"
      referencedColumns: ["produto_id"]
    }
                  ]
                },"lote_producao": {
                  Row: {
                    "concluido_em": string | null,"data": string,"encomenda_id": number | null,"id": number,"loja_id": number,"observacoes": string | null,"perc_perda": number | null,"produto_id": number,"qtd": number,"status": Database["beads"]['Enums']["status_lote"]
                  }
                  ComputedFields: never
                  Insert: {
                    "concluido_em"?: string | null,"data"?: string,"encomenda_id"?: number | null,"id"?: never,"loja_id"?: number,"observacoes"?: string | null,"perc_perda"?: number | null,"produto_id": number,"qtd": number,"status"?: Database["beads"]['Enums']["status_lote"]
                  }
                  Update: {
                    "concluido_em"?: string | null,"data"?: string,"encomenda_id"?: number | null,"id"?: never,"loja_id"?: number,"observacoes"?: string | null,"perc_perda"?: number | null,"produto_id"?: number,"qtd"?: number,"status"?: Database["beads"]['Enums']["status_lote"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "lote_producao_encomenda_id_fkey"
      columns: ["encomenda_id"]
isOneToOne: false
      referencedRelation: "encomenda"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lote_producao_encomenda_id_fkey"
      columns: ["encomenda_id"]
isOneToOne: false
      referencedRelation: "v_encomenda_resumo"
      referencedColumns: ["encomenda_id"]
    },{
      foreignKeyName: "lote_producao_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "produto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lote_producao_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_desempenho"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "lote_producao_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_estoque"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "lote_producao_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_preco"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "lote_producao_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_ranking"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "lote_producao_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_tempo"
      referencedColumns: ["produto_id"]
    }
                  ]
                },"lote_tempo": {
                  Row: {
                    "criado_por": string | null,"etapa": Database["beads"]['Enums']["etapa_lote"],"fim": string | null,"id": number,"inicio": string | null,"loja_id": number,"lote_id": number,"minutos": number | null,"minutos_manual": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "criado_por"?: string | null,"etapa": Database["beads"]['Enums']["etapa_lote"],"fim"?: string | null,"id"?: never,"inicio"?: string | null,"loja_id"?: number,"lote_id": number,"minutos"?: never,"minutos_manual"?: number | null
                  }
                  Update: {
                    "criado_por"?: string | null,"etapa"?: Database["beads"]['Enums']["etapa_lote"],"fim"?: string | null,"id"?: never,"inicio"?: string | null,"loja_id"?: number,"lote_id"?: number,"minutos"?: never,"minutos_manual"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "lote_tempo_lote_id_fkey"
      columns: ["lote_id"]
isOneToOne: false
      referencedRelation: "lote_producao"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lote_tempo_lote_id_fkey"
      columns: ["lote_id"]
isOneToOne: false
      referencedRelation: "v_lote_custo"
      referencedColumns: ["lote_id"]
    },{
      foreignKeyName: "lote_tempo_lote_id_fkey"
      columns: ["lote_id"]
isOneToOne: false
      referencedRelation: "v_lote_lista"
      referencedColumns: ["lote_id"]
    },{
      foreignKeyName: "lote_tempo_lote_id_fkey"
      columns: ["lote_id"]
isOneToOne: false
      referencedRelation: "v_lote_necessidade"
      referencedColumns: ["lote_id"]
    }
                  ]
                },"modelo": {
                  Row: {
                    "altura": number | null,"ativo": boolean,"complexidade": Database["beads"]['Enums']["complexidade"],"criado_em": string,"foto_path": string | null,"id": number,"largura": number | null,"loja_id": number,"minutos_estimados_un": number | null,"nome": string,"observacoes": string | null,"tipo_placa": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "altura"?: number | null,"ativo"?: boolean,"complexidade"?: Database["beads"]['Enums']["complexidade"],"criado_em"?: string,"foto_path"?: string | null,"id"?: never,"largura"?: number | null,"loja_id"?: number,"minutos_estimados_un"?: number | null,"nome": string,"observacoes"?: string | null,"tipo_placa"?: string | null
                  }
                  Update: {
                    "altura"?: number | null,"ativo"?: boolean,"complexidade"?: Database["beads"]['Enums']["complexidade"],"criado_em"?: string,"foto_path"?: string | null,"id"?: never,"largura"?: number | null,"loja_id"?: number,"minutos_estimados_un"?: number | null,"nome"?: string,"observacoes"?: string | null,"tipo_placa"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"modelo_cor": {
                  Row: {
                    "cor_id": number,"loja_id": number,"modelo_id": number,"qtd": number
                  }
                  ComputedFields: never
                  Insert: {
                    "cor_id": number,"loja_id"?: number,"modelo_id": number,"qtd": number
                  }
                  Update: {
                    "cor_id"?: number,"loja_id"?: number,"modelo_id"?: number,"qtd"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "modelo_cor_cor_id_fkey"
      columns: ["cor_id"]
isOneToOne: false
      referencedRelation: "cor"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "modelo_cor_cor_id_fkey"
      columns: ["cor_id"]
isOneToOne: false
      referencedRelation: "v_cor_estoque"
      referencedColumns: ["cor_id"]
    },{
      foreignKeyName: "modelo_cor_modelo_id_fkey"
      columns: ["modelo_id"]
isOneToOne: false
      referencedRelation: "modelo"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "modelo_cor_modelo_id_fkey"
      columns: ["modelo_id"]
isOneToOne: false
      referencedRelation: "v_modelo_resumo"
      referencedColumns: ["modelo_id"]
    },{
      foreignKeyName: "modelo_cor_modelo_id_fkey"
      columns: ["modelo_id"]
isOneToOne: false
      referencedRelation: "v_produto_preco"
      referencedColumns: ["modelo_id"]
    }
                  ]
                },"modelo_variacao": {
                  Row: {
                    "ativo": boolean,"foto_path": string | null,"id": number,"loja_id": number,"modelo_id": number,"nome": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ativo"?: boolean,"foto_path"?: string | null,"id"?: never,"loja_id"?: number,"modelo_id": number,"nome"?: string
                  }
                  Update: {
                    "ativo"?: boolean,"foto_path"?: string | null,"id"?: never,"loja_id"?: number,"modelo_id"?: number,"nome"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "modelo_variacao_modelo_id_fkey"
      columns: ["modelo_id"]
isOneToOne: false
      referencedRelation: "modelo"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "modelo_variacao_modelo_id_fkey"
      columns: ["modelo_id"]
isOneToOne: false
      referencedRelation: "v_modelo_resumo"
      referencedColumns: ["modelo_id"]
    },{
      foreignKeyName: "modelo_variacao_modelo_id_fkey"
      columns: ["modelo_id"]
isOneToOne: false
      referencedRelation: "v_produto_preco"
      referencedColumns: ["modelo_id"]
    }
                  ]
                },"movimento_acabamento": {
                  Row: {
                    "acabamento_id": number,"criado_por": string | null,"data": string,"id": number,"link_anuncio": string | null,"loja_id": number,"lote_id": number | null,"origem": Database["beads"]['Enums']["origem_mov"],"qtd": number,"valor_pago": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "acabamento_id": number,"criado_por"?: string | null,"data"?: string,"id"?: never,"link_anuncio"?: string | null,"loja_id"?: number,"lote_id"?: number | null,"origem": Database["beads"]['Enums']["origem_mov"],"qtd": number,"valor_pago"?: number | null
                  }
                  Update: {
                    "acabamento_id"?: number,"criado_por"?: string | null,"data"?: string,"id"?: never,"link_anuncio"?: string | null,"loja_id"?: number,"lote_id"?: number | null,"origem"?: Database["beads"]['Enums']["origem_mov"],"qtd"?: number,"valor_pago"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "movimento_acabamento_acabamento_id_fkey"
      columns: ["acabamento_id"]
isOneToOne: false
      referencedRelation: "acabamento"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "movimento_acabamento_acabamento_id_fkey"
      columns: ["acabamento_id"]
isOneToOne: false
      referencedRelation: "v_acabamento_estoque"
      referencedColumns: ["acabamento_id"]
    },{
      foreignKeyName: "movimento_acabamento_lote_id_fkey"
      columns: ["lote_id"]
isOneToOne: false
      referencedRelation: "lote_producao"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "movimento_acabamento_lote_id_fkey"
      columns: ["lote_id"]
isOneToOne: false
      referencedRelation: "v_lote_custo"
      referencedColumns: ["lote_id"]
    },{
      foreignKeyName: "movimento_acabamento_lote_id_fkey"
      columns: ["lote_id"]
isOneToOne: false
      referencedRelation: "v_lote_lista"
      referencedColumns: ["lote_id"]
    },{
      foreignKeyName: "movimento_acabamento_lote_id_fkey"
      columns: ["lote_id"]
isOneToOne: false
      referencedRelation: "v_lote_necessidade"
      referencedColumns: ["lote_id"]
    }
                  ]
                },"movimento_bead": {
                  Row: {
                    "compra_id": number | null,"cor_id": number,"criado_por": string | null,"data": string,"id": number,"loja_id": number,"lote_id": number | null,"obs": string | null,"origem": Database["beads"]['Enums']["origem_mov"],"qtd": number
                  }
                  ComputedFields: never
                  Insert: {
                    "compra_id"?: number | null,"cor_id": number,"criado_por"?: string | null,"data"?: string,"id"?: never,"loja_id"?: number,"lote_id"?: number | null,"obs"?: string | null,"origem": Database["beads"]['Enums']["origem_mov"],"qtd": number
                  }
                  Update: {
                    "compra_id"?: number | null,"cor_id"?: number,"criado_por"?: string | null,"data"?: string,"id"?: never,"loja_id"?: number,"lote_id"?: number | null,"obs"?: string | null,"origem"?: Database["beads"]['Enums']["origem_mov"],"qtd"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "movimento_bead_compra_id_fkey"
      columns: ["compra_id"]
isOneToOne: false
      referencedRelation: "compra_bead"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "movimento_bead_compra_id_fkey"
      columns: ["compra_id"]
isOneToOne: false
      referencedRelation: "v_compra_bead_preco"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "movimento_bead_cor_id_fkey"
      columns: ["cor_id"]
isOneToOne: false
      referencedRelation: "cor"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "movimento_bead_cor_id_fkey"
      columns: ["cor_id"]
isOneToOne: false
      referencedRelation: "v_cor_estoque"
      referencedColumns: ["cor_id"]
    },{
      foreignKeyName: "movimento_bead_lote_id_fkey"
      columns: ["lote_id"]
isOneToOne: false
      referencedRelation: "lote_producao"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "movimento_bead_lote_id_fkey"
      columns: ["lote_id"]
isOneToOne: false
      referencedRelation: "v_lote_custo"
      referencedColumns: ["lote_id"]
    },{
      foreignKeyName: "movimento_bead_lote_id_fkey"
      columns: ["lote_id"]
isOneToOne: false
      referencedRelation: "v_lote_lista"
      referencedColumns: ["lote_id"]
    },{
      foreignKeyName: "movimento_bead_lote_id_fkey"
      columns: ["lote_id"]
isOneToOne: false
      referencedRelation: "v_lote_necessidade"
      referencedColumns: ["lote_id"]
    }
                  ]
                },"movimento_produto": {
                  Row: {
                    "criado_por": string | null,"data": string,"id": number,"loja_id": number,"lote_id": number | null,"obs": string | null,"origem": Database["beads"]['Enums']["origem_mov"],"produto_id": number,"qtd": number,"venda_id": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "criado_por"?: string | null,"data"?: string,"id"?: never,"loja_id"?: number,"lote_id"?: number | null,"obs"?: string | null,"origem": Database["beads"]['Enums']["origem_mov"],"produto_id": number,"qtd": number,"venda_id"?: number | null
                  }
                  Update: {
                    "criado_por"?: string | null,"data"?: string,"id"?: never,"loja_id"?: number,"lote_id"?: number | null,"obs"?: string | null,"origem"?: Database["beads"]['Enums']["origem_mov"],"produto_id"?: number,"qtd"?: number,"venda_id"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "movimento_produto_lote_id_fkey"
      columns: ["lote_id"]
isOneToOne: false
      referencedRelation: "lote_producao"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "movimento_produto_lote_id_fkey"
      columns: ["lote_id"]
isOneToOne: false
      referencedRelation: "v_lote_custo"
      referencedColumns: ["lote_id"]
    },{
      foreignKeyName: "movimento_produto_lote_id_fkey"
      columns: ["lote_id"]
isOneToOne: false
      referencedRelation: "v_lote_lista"
      referencedColumns: ["lote_id"]
    },{
      foreignKeyName: "movimento_produto_lote_id_fkey"
      columns: ["lote_id"]
isOneToOne: false
      referencedRelation: "v_lote_necessidade"
      referencedColumns: ["lote_id"]
    },{
      foreignKeyName: "movimento_produto_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "produto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "movimento_produto_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_desempenho"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "movimento_produto_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_estoque"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "movimento_produto_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_preco"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "movimento_produto_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_ranking"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "movimento_produto_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_tempo"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "movimento_produto_venda_id_fkey"
      columns: ["venda_id"]
isOneToOne: false
      referencedRelation: "v_venda_lista"
      referencedColumns: ["venda_id"]
    },{
      foreignKeyName: "movimento_produto_venda_id_fkey"
      columns: ["venda_id"]
isOneToOne: false
      referencedRelation: "v_venda_resultado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "movimento_produto_venda_id_fkey"
      columns: ["venda_id"]
isOneToOne: false
      referencedRelation: "venda"
      referencedColumns: ["id"]
    }
                  ]
                },"produto": {
                  Row: {
                    "ativo": boolean,"foto_path": string | null,"id": number,"loja_id": number,"margem_desejada": number | null,"minutos_extra_un": number,"preco_praticado": number | null,"tipo": Database["beads"]['Enums']["tipo_produto"],"variacao_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "ativo"?: boolean,"foto_path"?: string | null,"id"?: never,"loja_id"?: number,"margem_desejada"?: number | null,"minutos_extra_un"?: number,"preco_praticado"?: number | null,"tipo": Database["beads"]['Enums']["tipo_produto"],"variacao_id": number
                  }
                  Update: {
                    "ativo"?: boolean,"foto_path"?: string | null,"id"?: never,"loja_id"?: number,"margem_desejada"?: number | null,"minutos_extra_un"?: number,"preco_praticado"?: number | null,"tipo"?: Database["beads"]['Enums']["tipo_produto"],"variacao_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "produto_variacao_id_fkey"
      columns: ["variacao_id"]
isOneToOne: false
      referencedRelation: "modelo_variacao"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "produto_variacao_id_fkey"
      columns: ["variacao_id"]
isOneToOne: false
      referencedRelation: "v_variacao_cor"
      referencedColumns: ["variacao_id"]
    }
                  ]
                },"produto_acabamento": {
                  Row: {
                    "acabamento_id": number,"loja_id": number,"produto_id": number,"qtd": number
                  }
                  ComputedFields: never
                  Insert: {
                    "acabamento_id": number,"loja_id"?: number,"produto_id": number,"qtd": number
                  }
                  Update: {
                    "acabamento_id"?: number,"loja_id"?: number,"produto_id"?: number,"qtd"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "produto_acabamento_acabamento_id_fkey"
      columns: ["acabamento_id"]
isOneToOne: false
      referencedRelation: "acabamento"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "produto_acabamento_acabamento_id_fkey"
      columns: ["acabamento_id"]
isOneToOne: false
      referencedRelation: "v_acabamento_estoque"
      referencedColumns: ["acabamento_id"]
    },{
      foreignKeyName: "produto_acabamento_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "produto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "produto_acabamento_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_desempenho"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "produto_acabamento_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_estoque"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "produto_acabamento_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_preco"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "produto_acabamento_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_ranking"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "produto_acabamento_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_tempo"
      referencedColumns: ["produto_id"]
    }
                  ]
                },"variacao_troca": {
                  Row: {
                    "cor_destino_id": number,"cor_origem_id": number,"loja_id": number,"variacao_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "cor_destino_id": number,"cor_origem_id": number,"loja_id"?: number,"variacao_id": number
                  }
                  Update: {
                    "cor_destino_id"?: number,"cor_origem_id"?: number,"loja_id"?: number,"variacao_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "variacao_troca_cor_destino_id_fkey"
      columns: ["cor_destino_id"]
isOneToOne: false
      referencedRelation: "cor"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "variacao_troca_cor_destino_id_fkey"
      columns: ["cor_destino_id"]
isOneToOne: false
      referencedRelation: "v_cor_estoque"
      referencedColumns: ["cor_id"]
    },{
      foreignKeyName: "variacao_troca_cor_origem_id_fkey"
      columns: ["cor_origem_id"]
isOneToOne: false
      referencedRelation: "cor"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "variacao_troca_cor_origem_id_fkey"
      columns: ["cor_origem_id"]
isOneToOne: false
      referencedRelation: "v_cor_estoque"
      referencedColumns: ["cor_id"]
    },{
      foreignKeyName: "variacao_troca_variacao_id_fkey"
      columns: ["variacao_id"]
isOneToOne: false
      referencedRelation: "modelo_variacao"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "variacao_troca_variacao_id_fkey"
      columns: ["variacao_id"]
isOneToOne: false
      referencedRelation: "v_variacao_cor"
      referencedColumns: ["variacao_id"]
    }
                  ]
                },"venda": {
                  Row: {
                    "acerto_id": number | null,"canal": Database["beads"]['Enums']["canal_venda"],"custo_unit": number,"data": string,"encomenda_id": number | null,"evento_id": number | null,"forma_pagamento_id": number | null,"id": number,"loja_id": number,"preco_unit": number,"produto_id": number,"qtd": number,"taxa_valor": number,"vendido_por": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "acerto_id"?: number | null,"canal"?: Database["beads"]['Enums']["canal_venda"],"custo_unit"?: number,"data"?: string,"encomenda_id"?: number | null,"evento_id"?: number | null,"forma_pagamento_id"?: number | null,"id"?: never,"loja_id"?: number,"preco_unit": number,"produto_id": number,"qtd": number,"taxa_valor"?: number,"vendido_por"?: string | null
                  }
                  Update: {
                    "acerto_id"?: number | null,"canal"?: Database["beads"]['Enums']["canal_venda"],"custo_unit"?: number,"data"?: string,"encomenda_id"?: number | null,"evento_id"?: number | null,"forma_pagamento_id"?: number | null,"id"?: never,"loja_id"?: number,"preco_unit"?: number,"produto_id"?: number,"qtd"?: number,"taxa_valor"?: number,"vendido_por"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "venda_acerto_id_fkey"
      columns: ["acerto_id"]
isOneToOne: false
      referencedRelation: "v_acerto_historico"
      referencedColumns: ["acerto_id"]
    },{
      foreignKeyName: "venda_encomenda_id_fkey"
      columns: ["encomenda_id"]
isOneToOne: false
      referencedRelation: "encomenda"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "venda_encomenda_id_fkey"
      columns: ["encomenda_id"]
isOneToOne: false
      referencedRelation: "v_encomenda_resumo"
      referencedColumns: ["encomenda_id"]
    },{
      foreignKeyName: "venda_evento_id_fkey"
      columns: ["evento_id"]
isOneToOne: false
      referencedRelation: "v_evento_resultado"
      referencedColumns: ["evento_id"]
    },{
      foreignKeyName: "venda_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "produto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "venda_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_desempenho"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "venda_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_estoque"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "venda_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_preco"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "venda_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_ranking"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "venda_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_tempo"
      referencedColumns: ["produto_id"]
    }
                  ]
                }
          }
          Views: {
            "v_acabamento_estoque": {
                  Row: {
                    "acabamento_id": number,"custo_unitario": number,"estoque": number | null,"estoque_baixo": boolean | null,"estoque_minimo": number,"loja_id": number,"nome": string
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_acerto_aberto": {
                  Row: {
                    "custo_reembolso": number | null,"loja_id": number,"lucro": number | null,"lucro_quem_produz": number | null,"lucro_quem_vende": number | null,"receita": number | null,"taxas": number | null,"vendas": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_acerto_historico": {
                  Row: {
                    "acerto_id": number,"custo_reembolso": number | null,"data": string,"loja_id": number,"lucro": number | null,"lucro_quem_produz": number | null,"lucro_quem_vende": number | null,"observacoes": string | null,"receita": number | null,"vendas": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_compra_acabamento": {
                  Row: {
                    "acabamento": string,"acabamento_id": number,"data": string,"id": number,"link_anuncio": string | null,"loja_id": number,"preco_unit": number | null,"qtd": number,"valor_pago": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "movimento_acabamento_acabamento_id_fkey"
      columns: ["acabamento_id"]
isOneToOne: false
      referencedRelation: "acabamento"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "movimento_acabamento_acabamento_id_fkey"
      columns: ["acabamento_id"]
isOneToOne: false
      referencedRelation: "v_acabamento_estoque"
      referencedColumns: ["acabamento_id"]
    }
                  ]
                },"v_compra_bead_preco": {
                  Row: {
                    "cor": string,"cor_id": number,"data": string,"fornecedor": string | null,"id": number,"link_anuncio": string | null,"loja_id": number,"observacoes": string | null,"peso_g": number | null,"preco_por_mil": number | null,"qtd_beads": number,"ultima_compra": boolean | null,"valor_pago": number
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "compra_bead_cor_id_fkey"
      columns: ["cor_id"]
isOneToOne: false
      referencedRelation: "cor"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "compra_bead_cor_id_fkey"
      columns: ["cor_id"]
isOneToOne: false
      referencedRelation: "v_cor_estoque"
      referencedColumns: ["cor_id"]
    }
                  ]
                },"v_cor_estoque": {
                  Row: {
                    "ativo": boolean,"beads_por_grama": number | null,"codigo_fabricante": string | null,"cor_id": number,"custo_por_bead": number | null,"estoque_baixo": boolean | null,"estoque_beads": number | null,"estoque_g": number | null,"estoque_minimo": number,"hex": string,"loja_id": number,"marca": string,"nome": string,"tamanho": Database["beads"]['Enums']["tamanho_bead"]
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_dashboard_mensal": {
                  Row: {
                    "faturamento": number | null,"itens": number | null,"loja_id": number,"lucro": number | null,"mes": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_dashboard_mes": {
                  Row: {
                    "custo_feiras": number | null,"faturamento": number | null,"horas_producao": number | null,"itens": number | null,"loja_id": number | null,"lucro_liquido": number | null,"lucro_por_hora": number | null,"lucro_vendas": number | null,"mes": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_encomenda_resumo": {
                  Row: {
                    "cliente_nome": string,"contato": string | null,"data_pedido": string,"encomenda_id": number,"loja_id": number,"observacoes": string | null,"pecas": number | null,"pecas_prontas": number | null,"prazo": string | null,"saldo": number | null,"sinal_pago": number,"status": Database["beads"]['Enums']["status_encomenda"],"total_itens": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_evento_resultado": {
                  Row: {
                    "custo_evento": number | null,"data": string,"evento_id": number,"faturamento": number | null,"itens_levados": number | null,"itens_vendidos": number | null,"itens_voltaram": number | null,"loja_id": number,"lucro_vendas": number | null,"nome": string,"resultado": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_lote_custo": {
                  Row: {
                    "beads_consumidos": number | null,"beads_previstos": number | null,"custo_total_lote": number | null,"lote_id": number,"minutos_total": number | null,"minutos_un": number | null,"nome_produto": string | null,"perc_perda": number | null,"produto_id": number,"qtd": number,"status": Database["beads"]['Enums']["status_lote"]
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "lote_producao_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "produto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lote_producao_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_desempenho"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "lote_producao_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_estoque"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "lote_producao_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_preco"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "lote_producao_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_ranking"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "lote_producao_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_tempo"
      referencedColumns: ["produto_id"]
    }
                  ]
                },"v_lote_lista": {
                  Row: {
                    "concluido_em": string | null,"data": string,"encomenda_id": number | null,"loja_id": number,"lote_id": number,"minutos_total": number | null,"nome_produto": string | null,"observacoes": string | null,"perc_perda": number | null,"produto_id": number,"qtd": number,"rodando": boolean | null,"status": Database["beads"]['Enums']["status_lote"]
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "lote_producao_encomenda_id_fkey"
      columns: ["encomenda_id"]
isOneToOne: false
      referencedRelation: "encomenda"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lote_producao_encomenda_id_fkey"
      columns: ["encomenda_id"]
isOneToOne: false
      referencedRelation: "v_encomenda_resumo"
      referencedColumns: ["encomenda_id"]
    },{
      foreignKeyName: "lote_producao_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "produto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lote_producao_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_desempenho"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "lote_producao_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_estoque"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "lote_producao_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_preco"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "lote_producao_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_ranking"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "lote_producao_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_tempo"
      referencedColumns: ["produto_id"]
    }
                  ]
                },"v_lote_necessidade": {
                  Row: {
                    "cor": string,"cor_id": number | null,"estoque": number | null,"hex": string,"loja_id": number,"lote_id": number,"necessario": number | null,"suficiente": boolean | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_modelo_resumo": {
                  Row: {
                    "altura": number | null,"ativo": boolean,"complexidade": Database["beads"]['Enums']["complexidade"],"foto_path": string | null,"largura": number | null,"loja_id": number,"modelo_id": number,"nome": string,"produtos": number | null,"total_beads": number | null,"variacoes": number | null
                  }
                  ComputedFields: never
                  Insert: {
                           "altura"?: number | null,"ativo"?: boolean | null,"complexidade"?: Database["beads"]['Enums']["complexidade"] | null,"foto_path"?: string | null,"largura"?: number | null,"loja_id"?: number | null,"modelo_id"?: number | null,"nome"?: string | null,"produtos"?: never,"total_beads"?: never,"variacoes"?: never
                         }
                        Update: {
                           "altura"?: number | null,"ativo"?: boolean | null,"complexidade"?: Database["beads"]['Enums']["complexidade"] | null,"foto_path"?: string | null,"largura"?: number | null,"loja_id"?: number | null,"modelo_id"?: number | null,"nome"?: string | null,"produtos"?: never,"total_beads"?: never,"variacoes"?: never
                         }
                        Relationships: [
                    
                  ]
                },"v_produto_desempenho": {
                  Row: {
                    "loja_id": number,"lucro": number | null,"lucro_medio_un": number | null,"lucro_por_hora_real": number | null,"lucro_por_hora_tabela": number | null,"minutos_un": number | null,"nome_produto": string | null,"produto_id": number,"receita": number | null,"unidades": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_produto_estoque": {
                  Row: {
                    "estoque": number | null,"loja_id": number,"nome_produto": string | null,"produto_id": number,"tipo": Database["beads"]['Enums']["tipo_produto"]
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_produto_preco": {
                  Row: {
                    "custo_acabamento": number | null,"custo_indireto": number | null,"custo_mao_obra": number | null,"custo_material": number | null,"custo_total": number | null,"indireto_tipo": string,"indireto_valor": number,"loja_id": number,"lucro_por_hora": number | null,"lucro_un": number | null,"margem_desejada": number | null,"margem_real": number | null,"minutos_un": number | null,"modelo": string,"modelo_id": number,"nome_produto": string | null,"preco_praticado": number | null,"preco_sugerido": number | null,"produto_id": number,"taxa_venda_padrao": number,"tempo_real": boolean | null,"tipo": Database["beads"]['Enums']["tipo_produto"],"total_beads": number | null,"variacao": string
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_produto_ranking": {
                  Row: {
                    "loja_id": number,"lucro": number | null,"lucro_por_hora": number | null,"nome_produto": string | null,"produto_id": number,"receita": number | null,"unidades": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_produto_tempo": {
                  Row: {
                    "minutos_un": number | null,"produto_id": number,"tempo_real": boolean | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_variacao_cor": {
                  Row: {
                    "cor_id": number | null,"qtd": number | null,"variacao_id": number
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_venda_lista": {
                  Row: {
                    "acerto_id": number | null,"canal": Database["beads"]['Enums']["canal_venda"],"custo": number | null,"data": string,"encomenda_id": number | null,"evento_id": number | null,"forma_pagamento": string | null,"loja_id": number,"lucro": number | null,"nome_produto": string | null,"preco_unit": number,"produto_id": number,"qtd": number,"receita": number | null,"taxa_valor": number,"venda_id": number
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "venda_acerto_id_fkey"
      columns: ["acerto_id"]
isOneToOne: false
      referencedRelation: "v_acerto_historico"
      referencedColumns: ["acerto_id"]
    },{
      foreignKeyName: "venda_encomenda_id_fkey"
      columns: ["encomenda_id"]
isOneToOne: false
      referencedRelation: "encomenda"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "venda_encomenda_id_fkey"
      columns: ["encomenda_id"]
isOneToOne: false
      referencedRelation: "v_encomenda_resumo"
      referencedColumns: ["encomenda_id"]
    },{
      foreignKeyName: "venda_evento_id_fkey"
      columns: ["evento_id"]
isOneToOne: false
      referencedRelation: "v_evento_resultado"
      referencedColumns: ["evento_id"]
    },{
      foreignKeyName: "venda_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "produto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "venda_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_desempenho"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "venda_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_estoque"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "venda_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_preco"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "venda_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_ranking"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "venda_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_tempo"
      referencedColumns: ["produto_id"]
    }
                  ]
                },"v_venda_resultado": {
                  Row: {
                    "acerto_id": number | null,"canal": Database["beads"]['Enums']["canal_venda"],"custo": number | null,"custo_unit": number,"data": string,"encomenda_id": number | null,"evento_id": number | null,"forma_pagamento_id": number | null,"id": number,"loja_id": number,"lucro": number | null,"mes": string | null,"preco_unit": number,"produto_id": number,"qtd": number,"receita": number | null,"taxa_valor": number,"vendido_por": string | null
                  }
                  ComputedFields: never
                  Insert: {
                           "acerto_id"?: number | null,"canal"?: Database["beads"]['Enums']["canal_venda"] | null,"custo"?: never,"custo_unit"?: number | null,"data"?: string | null,"encomenda_id"?: number | null,"evento_id"?: number | null,"forma_pagamento_id"?: number | null,"id"?: number | null,"loja_id"?: number | null,"lucro"?: never,"mes"?: never,"preco_unit"?: number | null,"produto_id"?: number | null,"qtd"?: number | null,"receita"?: never,"taxa_valor"?: number | null,"vendido_por"?: string | null
                         }
                        Update: {
                           "acerto_id"?: number | null,"canal"?: Database["beads"]['Enums']["canal_venda"] | null,"custo"?: never,"custo_unit"?: number | null,"data"?: string | null,"encomenda_id"?: number | null,"evento_id"?: number | null,"forma_pagamento_id"?: number | null,"id"?: number | null,"loja_id"?: number | null,"lucro"?: never,"mes"?: never,"preco_unit"?: number | null,"produto_id"?: number | null,"qtd"?: number | null,"receita"?: never,"taxa_valor"?: number | null,"vendido_por"?: string | null
                         }
                        Relationships: [
                    {
      foreignKeyName: "venda_acerto_id_fkey"
      columns: ["acerto_id"]
isOneToOne: false
      referencedRelation: "v_acerto_historico"
      referencedColumns: ["acerto_id"]
    },{
      foreignKeyName: "venda_encomenda_id_fkey"
      columns: ["encomenda_id"]
isOneToOne: false
      referencedRelation: "encomenda"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "venda_encomenda_id_fkey"
      columns: ["encomenda_id"]
isOneToOne: false
      referencedRelation: "v_encomenda_resumo"
      referencedColumns: ["encomenda_id"]
    },{
      foreignKeyName: "venda_evento_id_fkey"
      columns: ["evento_id"]
isOneToOne: false
      referencedRelation: "v_evento_resultado"
      referencedColumns: ["evento_id"]
    },{
      foreignKeyName: "venda_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "produto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "venda_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_desempenho"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "venda_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_estoque"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "venda_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_preco"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "venda_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_ranking"
      referencedColumns: ["produto_id"]
    },{
      foreignKeyName: "venda_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "v_produto_tempo"
      referencedColumns: ["produto_id"]
    }
                  ]
                }
          }
          Functions: {
            "carregar_exemplo":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"concluir_lote":
{ Args: { "p_lote_id": number }; Returns: undefined
                           },
"desfazer_acerto":
{ Args: { "p_acerto_id": number }; Returns: undefined
                           },
"entregar_encomenda":
{ Args: { "p_encomenda_id": number,"p_forma_pagamento_id": number }; Returns: number
                           },
"fechar_acerto":
{ Args: { "p_obs"?: string }; Returns: number
                           },
"iniciar_cronometro":
{ Args: { "p_etapa": Database["beads"]['Enums']["etapa_lote"],"p_lote_id": number }; Returns: number
                           },
"parar_cronometro":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"reabrir_lote":
{ Args: { "p_lote_id": number }; Returns: undefined
                           },
"salvar_acabamentos_produto":
{ Args: { "p_itens": Json,"p_produto_id": number }; Returns: undefined
                           },
"salvar_receita":
{ Args: { "p_itens": Json,"p_modelo_id": number }; Returns: undefined
                           },
"salvar_variacao":
{ Args: { "p_modelo_id": number,"p_nome": string,"p_trocas": Json,"p_variacao_id": number }; Returns: number
                           }
          }
          Enums: {
            "canal_venda": "feira"|"encomenda"|"whatsapp"|"instagram"|"marketplace","complexidade": "baixa"|"media"|"alta","etapa_lote": "separacao"|"montagem"|"ferro"|"acabamento","origem_mov": "compra"|"lote"|"venda"|"ajuste","status_encomenda": "orcamento"|"confirmada"|"em_producao"|"pronta"|"entregue"|"cancelada","status_lote": "planejado"|"montando"|"passando_ferro"|"acabamento"|"pronto"|"cancelado","tamanho_bead": "2.6mm"|"5mm","tipo_produto": "chaveiro"|"ima"|"quadro"|"outro"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"core": {
          Tables: {
            "acerto": {
                  Row: {
                    "data": string,"divisao_lucro_perc": number | null,"id": number,"loja_id": number,"observacoes": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "data"?: string,"divisao_lucro_perc"?: number | null,"id"?: never,"loja_id"?: number,"observacoes"?: string | null
                  }
                  Update: {
                    "data"?: string,"divisao_lucro_perc"?: number | null,"id"?: never,"loja_id"?: number,"observacoes"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "acerto_loja_id_fkey"
      columns: ["loja_id"]
isOneToOne: false
      referencedRelation: "loja"
      referencedColumns: ["id"]
    }
                  ]
                },"evento": {
                  Row: {
                    "data": string,"encerrado": boolean,"id": number,"local": string | null,"loja_id": number,"nome": string,"observacoes": string | null,"outros_custos": number,"taxa_fixa": number,"taxa_perc": number
                  }
                  ComputedFields: never
                  Insert: {
                    "data": string,"encerrado"?: boolean,"id"?: never,"local"?: string | null,"loja_id"?: number,"nome": string,"observacoes"?: string | null,"outros_custos"?: number,"taxa_fixa"?: number,"taxa_perc"?: number
                  }
                  Update: {
                    "data"?: string,"encerrado"?: boolean,"id"?: never,"local"?: string | null,"loja_id"?: number,"nome"?: string,"observacoes"?: string | null,"outros_custos"?: number,"taxa_fixa"?: number,"taxa_perc"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "evento_loja_id_fkey"
      columns: ["loja_id"]
isOneToOne: false
      referencedRelation: "loja"
      referencedColumns: ["id"]
    }
                  ]
                },"forma_pagamento": {
                  Row: {
                    "ativo": boolean,"id": number,"loja_id": number,"nome": string,"taxa_fixa": number,"taxa_perc": number
                  }
                  ComputedFields: never
                  Insert: {
                    "ativo"?: boolean,"id"?: never,"loja_id"?: number,"nome": string,"taxa_fixa"?: number,"taxa_perc"?: number
                  }
                  Update: {
                    "ativo"?: boolean,"id"?: never,"loja_id"?: number,"nome"?: string,"taxa_fixa"?: number,"taxa_perc"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "forma_pagamento_loja_id_fkey"
      columns: ["loja_id"]
isOneToOne: false
      referencedRelation: "loja"
      referencedColumns: ["id"]
    }
                  ]
                },"loja": {
                  Row: {
                    "criado_em": string,"divisao_lucro_perc": number,"id": number,"nome": string
                  }
                  ComputedFields: never
                  Insert: {
                    "criado_em"?: string,"divisao_lucro_perc"?: number,"id"?: never,"nome": string
                  }
                  Update: {
                    "criado_em"?: string,"divisao_lucro_perc"?: number,"id"?: never,"nome"?: string
                  }
                  Relationships: [
                    
                  ]
                },"loja_membro": {
                  Row: {
                    "loja_id": number,"papel": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "loja_id": number,"papel"?: string,"user_id": string
                  }
                  Update: {
                    "loja_id"?: number,"papel"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "loja_membro_loja_id_fkey"
      columns: ["loja_id"]
isOneToOne: false
      referencedRelation: "loja"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "v_acerto_aberto": {
                  Row: {
                    "custo_3d": number | null,"custo_beads": number | null,"custo_reembolso": number | null,"divisao_lucro_perc": number,"loja_id": number | null,"lucro": number | null,"lucro_quem_produz": number | null,"lucro_quem_vende": number | null,"receita": number | null,"taxas": number | null,"total_quem_produz": number | null,"unidades": number | null,"vendas": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_acerto_resumo": {
                  Row: {
                    "acerto_id": number,"custo_3d": number | null,"custo_beads": number | null,"data": string,"divisao_lucro_perc": number | null,"loja_id": number,"lucro": number | null,"lucro_quem_produz": number | null,"lucro_quem_vende": number | null,"observacoes": string | null,"receita": number | null,"vendas": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "acerto_loja_id_fkey"
      columns: ["loja_id"]
isOneToOne: false
      referencedRelation: "loja"
      referencedColumns: ["id"]
    }
                  ]
                },"v_dashboard_mensal": {
                  Row: {
                    "app": string | null,"faturamento": number | null,"itens": number | null,"loja_id": number | null,"lucro": number | null,"mes": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_evento_resultado": {
                  Row: {
                    "custo_evento": number | null,"data": string,"encerrado": boolean,"evento_id": number,"faturamento": number | null,"faturamento_3d": number | null,"faturamento_beads": number | null,"itens_vendidos": number | null,"local": string | null,"loja_id": number,"lucro_vendas": number | null,"nome": string,"resultado": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "evento_loja_id_fkey"
      columns: ["loja_id"]
isOneToOne: false
      referencedRelation: "loja"
      referencedColumns: ["id"]
    }
                  ]
                },"v_venda": {
                  Row: {
                    "acerto_id": number | null,"app": string | null,"canal": string | null,"custo": number | null,"data": string | null,"evento_id": number | null,"forma_pagamento_id": number | null,"item": string | null,"loja_id": number | null,"lucro": number | null,"mes": string | null,"preco_unit": number | null,"qtd": number | null,"receita": number | null,"taxa_valor": number | null,"venda_id": number | null,"vendido_por": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "adicionar_membro":
{ Args: { "p_email": string,"p_loja_id": number }; Returns: undefined
                           },
"criar_loja":
{ Args: { "p_nome": string }; Returns: number
                           },
"definir_divisao_lucro":
{ Args: { "p_loja_id"?: number,"p_perc": number }; Returns: undefined
                           },
"desfazer_acerto":
{ Args: { "p_acerto_id": number }; Returns: undefined
                           },
"fechar_acerto":
{ Args: { "p_obs"?: string }; Returns: number
                           },
"loja_atual":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"membros_da_loja":
{ Args: Record<PropertyKey, never>; Returns: {
              "email": string,"loja_id": number,"papel": string,"user_id": string
            }[]
                           },
"minhas_lojas":
{ Args: Record<PropertyKey, never>; Returns: number[]
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"impressao3d": {
          Tables: {
            "canal": {
                  Row: {
                    "ativo": boolean,"id": number,"loja_id": number,"nome": string,"ordem": number,"taxa_fixa": number,"taxa_perc": number,"tipo": Database["impressao3d"]['Enums']["tipo_canal"]
                  }
                  ComputedFields: never
                  Insert: {
                    "ativo"?: boolean,"id"?: never,"loja_id"?: number,"nome": string,"ordem"?: number,"taxa_fixa"?: number,"taxa_perc"?: number,"tipo": Database["impressao3d"]['Enums']["tipo_canal"]
                  }
                  Update: {
                    "ativo"?: boolean,"id"?: never,"loja_id"?: number,"nome"?: string,"ordem"?: number,"taxa_fixa"?: number,"taxa_perc"?: number,"tipo"?: Database["impressao3d"]['Enums']["tipo_canal"]
                  }
                  Relationships: [
                    
                  ]
                },"configuracao": {
                  Row: {
                    "atualizado_em": string,"energia_hora": number,"filamento_kg": number,"loja_id": number,"mao_obra_hora": number,"maquina_hora": number,"margem_padrao": number,"validade_orcamento_dias": number
                  }
                  ComputedFields: never
                  Insert: {
                    "atualizado_em"?: string,"energia_hora"?: number,"filamento_kg"?: number,"loja_id": number,"mao_obra_hora"?: number,"maquina_hora"?: number,"margem_padrao"?: number,"validade_orcamento_dias"?: number
                  }
                  Update: {
                    "atualizado_em"?: string,"energia_hora"?: number,"filamento_kg"?: number,"loja_id"?: number,"mao_obra_hora"?: number,"maquina_hora"?: number,"margem_padrao"?: number,"validade_orcamento_dias"?: number
                  }
                  Relationships: [
                    
                  ]
                },"filamento": {
                  Row: {
                    "ativo": boolean,"hex": string | null,"id": number,"link_anuncio": string | null,"loja_id": number,"marca": string | null,"material": Database["impressao3d"]['Enums']["material_filamento"],"nome": string,"preco_kg": number
                  }
                  ComputedFields: never
                  Insert: {
                    "ativo"?: boolean,"hex"?: string | null,"id"?: never,"link_anuncio"?: string | null,"loja_id"?: number,"marca"?: string | null,"material"?: Database["impressao3d"]['Enums']["material_filamento"],"nome": string,"preco_kg": number
                  }
                  Update: {
                    "ativo"?: boolean,"hex"?: string | null,"id"?: never,"link_anuncio"?: string | null,"loja_id"?: number,"marca"?: string | null,"material"?: Database["impressao3d"]['Enums']["material_filamento"],"nome"?: string,"preco_kg"?: number
                  }
                  Relationships: [
                    
                  ]
                },"movimento_estoque": {
                  Row: {
                    "criado_por": string | null,"custo_unit": number | null,"data": string,"id": number,"loja_id": number,"obs": string | null,"origem": Database["impressao3d"]['Enums']["origem_mov"],"projeto_id": number,"qtd": number,"venda_id": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "criado_por"?: string | null,"custo_unit"?: number | null,"data"?: string,"id"?: never,"loja_id"?: number,"obs"?: string | null,"origem": Database["impressao3d"]['Enums']["origem_mov"],"projeto_id": number,"qtd": number,"venda_id"?: number | null
                  }
                  Update: {
                    "criado_por"?: string | null,"custo_unit"?: number | null,"data"?: string,"id"?: never,"loja_id"?: number,"obs"?: string | null,"origem"?: Database["impressao3d"]['Enums']["origem_mov"],"projeto_id"?: number,"qtd"?: number,"venda_id"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "movimento_estoque_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "projeto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "movimento_estoque_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_estoque"
      referencedColumns: ["projeto_id"]
    },{
      foreignKeyName: "movimento_estoque_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_projeto_custo"
      referencedColumns: ["projeto_id"]
    },{
      foreignKeyName: "movimento_estoque_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_projeto_preco_canal"
      referencedColumns: ["projeto_id"]
    },{
      foreignKeyName: "movimento_estoque_venda_id_fkey"
      columns: ["venda_id"]
isOneToOne: false
      referencedRelation: "v_venda_resultado"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "movimento_estoque_venda_id_fkey"
      columns: ["venda_id"]
isOneToOne: false
      referencedRelation: "venda"
      referencedColumns: ["id"]
    }
                  ]
                },"orcamento": {
                  Row: {
                    "canal_id": number | null,"cliente_nome": string,"contato": string | null,"criado_em": string,"data_solicitacao": string,"frete": number,"id": number,"loja_id": number,"observacoes": string | null,"origem_id": string | null,"preco_unit": number,"projeto_id": number,"qtd": number,"status": Database["impressao3d"]['Enums']["status_orcamento"],"validade_dias": number
                  }
                  ComputedFields: never
                  Insert: {
                    "canal_id"?: number | null,"cliente_nome": string,"contato"?: string | null,"criado_em"?: string,"data_solicitacao"?: string,"frete"?: number,"id"?: never,"loja_id"?: number,"observacoes"?: string | null,"origem_id"?: string | null,"preco_unit": number,"projeto_id": number,"qtd"?: number,"status"?: Database["impressao3d"]['Enums']["status_orcamento"],"validade_dias"?: number
                  }
                  Update: {
                    "canal_id"?: number | null,"cliente_nome"?: string,"contato"?: string | null,"criado_em"?: string,"data_solicitacao"?: string,"frete"?: number,"id"?: never,"loja_id"?: number,"observacoes"?: string | null,"origem_id"?: string | null,"preco_unit"?: number,"projeto_id"?: number,"qtd"?: number,"status"?: Database["impressao3d"]['Enums']["status_orcamento"],"validade_dias"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "orcamento_canal_id_fkey"
      columns: ["canal_id"]
isOneToOne: false
      referencedRelation: "canal"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orcamento_canal_id_fkey"
      columns: ["canal_id"]
isOneToOne: false
      referencedRelation: "v_projeto_preco_canal"
      referencedColumns: ["canal_id"]
    },{
      foreignKeyName: "orcamento_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "projeto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orcamento_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_estoque"
      referencedColumns: ["projeto_id"]
    },{
      foreignKeyName: "orcamento_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_projeto_custo"
      referencedColumns: ["projeto_id"]
    },{
      foreignKeyName: "orcamento_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_projeto_preco_canal"
      referencedColumns: ["projeto_id"]
    }
                  ]
                },"plate": {
                  Row: {
                    "id": number,"loja_id": number,"minutos": number,"nome": string,"ordem": number,"projeto_id": number,"repeticoes": number
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: never,"loja_id"?: number,"minutos"?: number,"nome"?: string,"ordem"?: number,"projeto_id": number,"repeticoes"?: number
                  }
                  Update: {
                    "id"?: never,"loja_id"?: number,"minutos"?: number,"nome"?: string,"ordem"?: number,"projeto_id"?: number,"repeticoes"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "plate_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "projeto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "plate_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_estoque"
      referencedColumns: ["projeto_id"]
    },{
      foreignKeyName: "plate_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_projeto_custo"
      referencedColumns: ["projeto_id"]
    },{
      foreignKeyName: "plate_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_projeto_preco_canal"
      referencedColumns: ["projeto_id"]
    }
                  ]
                },"plate_filamento": {
                  Row: {
                    "filamento_id": number | null,"gramas": number,"id": number,"loja_id": number,"material": Database["impressao3d"]['Enums']["material_filamento"],"nome": string | null,"plate_id": number,"preco_kg": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "filamento_id"?: number | null,"gramas": number,"id"?: never,"loja_id"?: number,"material"?: Database["impressao3d"]['Enums']["material_filamento"],"nome"?: string | null,"plate_id": number,"preco_kg"?: number | null
                  }
                  Update: {
                    "filamento_id"?: number | null,"gramas"?: number,"id"?: never,"loja_id"?: number,"material"?: Database["impressao3d"]['Enums']["material_filamento"],"nome"?: string | null,"plate_id"?: number,"preco_kg"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "plate_filamento_filamento_id_fkey"
      columns: ["filamento_id"]
isOneToOne: false
      referencedRelation: "filamento"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "plate_filamento_plate_id_fkey"
      columns: ["plate_id"]
isOneToOne: false
      referencedRelation: "plate"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "plate_filamento_plate_id_fkey"
      columns: ["plate_id"]
isOneToOne: false
      referencedRelation: "v_plate_custo"
      referencedColumns: ["plate_id"]
    }
                  ]
                },"projeto": {
                  Row: {
                    "ativo": boolean,"atualizado_em": string,"canal_id": number | null,"criado_em": string,"energia_hora": number | null,"foto_path": string | null,"id": number,"link_makerworld": string | null,"loja_id": number,"maquina_hora": number | null,"margem_desejada": number | null,"nome": string,"nome_original": string | null,"observacoes": string | null,"origem_id": string | null,"preco_praticado": number | null,"taxa_perc": number | null,"unidades": number
                  }
                  ComputedFields: never
                  Insert: {
                    "ativo"?: boolean,"atualizado_em"?: string,"canal_id"?: number | null,"criado_em"?: string,"energia_hora"?: number | null,"foto_path"?: string | null,"id"?: never,"link_makerworld"?: string | null,"loja_id"?: number,"maquina_hora"?: number | null,"margem_desejada"?: number | null,"nome": string,"nome_original"?: string | null,"observacoes"?: string | null,"origem_id"?: string | null,"preco_praticado"?: number | null,"taxa_perc"?: number | null,"unidades"?: number
                  }
                  Update: {
                    "ativo"?: boolean,"atualizado_em"?: string,"canal_id"?: number | null,"criado_em"?: string,"energia_hora"?: number | null,"foto_path"?: string | null,"id"?: never,"link_makerworld"?: string | null,"loja_id"?: number,"maquina_hora"?: number | null,"margem_desejada"?: number | null,"nome"?: string,"nome_original"?: string | null,"observacoes"?: string | null,"origem_id"?: string | null,"preco_praticado"?: number | null,"taxa_perc"?: number | null,"unidades"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "projeto_canal_id_fkey"
      columns: ["canal_id"]
isOneToOne: false
      referencedRelation: "canal"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "projeto_canal_id_fkey"
      columns: ["canal_id"]
isOneToOne: false
      referencedRelation: "v_projeto_preco_canal"
      referencedColumns: ["canal_id"]
    }
                  ]
                },"projeto_extra": {
                  Row: {
                    "id": number,"loja_id": number,"nome": string,"projeto_id": number,"qtd_por_unidade": number,"valor_unit": number
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: never,"loja_id"?: number,"nome": string,"projeto_id": number,"qtd_por_unidade"?: number,"valor_unit"?: number
                  }
                  Update: {
                    "id"?: never,"loja_id"?: number,"nome"?: string,"projeto_id"?: number,"qtd_por_unidade"?: number,"valor_unit"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "projeto_extra_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "projeto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "projeto_extra_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_estoque"
      referencedColumns: ["projeto_id"]
    },{
      foreignKeyName: "projeto_extra_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_projeto_custo"
      referencedColumns: ["projeto_id"]
    },{
      foreignKeyName: "projeto_extra_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_projeto_preco_canal"
      referencedColumns: ["projeto_id"]
    }
                  ]
                },"projeto_mao_obra": {
                  Row: {
                    "id": number,"loja_id": number,"minutos": number,"nome": string,"projeto_id": number,"valor_hora": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: never,"loja_id"?: number,"minutos"?: number,"nome": string,"projeto_id": number,"valor_hora"?: number | null
                  }
                  Update: {
                    "id"?: never,"loja_id"?: number,"minutos"?: number,"nome"?: string,"projeto_id"?: number,"valor_hora"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "projeto_mao_obra_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "projeto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "projeto_mao_obra_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_estoque"
      referencedColumns: ["projeto_id"]
    },{
      foreignKeyName: "projeto_mao_obra_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_projeto_custo"
      referencedColumns: ["projeto_id"]
    },{
      foreignKeyName: "projeto_mao_obra_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_projeto_preco_canal"
      referencedColumns: ["projeto_id"]
    }
                  ]
                },"venda": {
                  Row: {
                    "acerto_id": number | null,"baixa_estoque": boolean,"canal_id": number | null,"cliente": string | null,"custo_unit": number | null,"data": string,"evento_id": number | null,"forma_pagamento_id": number | null,"id": number,"loja_id": number,"orcamento_id": number | null,"origem_id": string | null,"preco_unit": number,"projeto_id": number,"qtd": number,"taxa_valor": number,"vendido_por": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "acerto_id"?: number | null,"baixa_estoque"?: boolean,"canal_id"?: number | null,"cliente"?: string | null,"custo_unit"?: number | null,"data"?: string,"evento_id"?: number | null,"forma_pagamento_id"?: number | null,"id"?: never,"loja_id"?: number,"orcamento_id"?: number | null,"origem_id"?: string | null,"preco_unit": number,"projeto_id": number,"qtd": number,"taxa_valor"?: number,"vendido_por"?: string | null
                  }
                  Update: {
                    "acerto_id"?: number | null,"baixa_estoque"?: boolean,"canal_id"?: number | null,"cliente"?: string | null,"custo_unit"?: number | null,"data"?: string,"evento_id"?: number | null,"forma_pagamento_id"?: number | null,"id"?: never,"loja_id"?: number,"orcamento_id"?: number | null,"origem_id"?: string | null,"preco_unit"?: number,"projeto_id"?: number,"qtd"?: number,"taxa_valor"?: number,"vendido_por"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "venda_canal_id_fkey"
      columns: ["canal_id"]
isOneToOne: false
      referencedRelation: "canal"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "venda_canal_id_fkey"
      columns: ["canal_id"]
isOneToOne: false
      referencedRelation: "v_projeto_preco_canal"
      referencedColumns: ["canal_id"]
    },{
      foreignKeyName: "venda_orcamento_id_fkey"
      columns: ["orcamento_id"]
isOneToOne: false
      referencedRelation: "orcamento"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "venda_orcamento_id_fkey"
      columns: ["orcamento_id"]
isOneToOne: false
      referencedRelation: "v_orcamento"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "venda_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "projeto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "venda_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_estoque"
      referencedColumns: ["projeto_id"]
    },{
      foreignKeyName: "venda_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_projeto_custo"
      referencedColumns: ["projeto_id"]
    },{
      foreignKeyName: "venda_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_projeto_preco_canal"
      referencedColumns: ["projeto_id"]
    }
                  ]
                }
          }
          Views: {
            "v_estoque": {
                  Row: {
                    "custo_atual_projeto": number | null,"custo_medio_estoque": number | null,"entradas": number | null,"loja_id": number,"nome": string,"preco_praticado": number | null,"projeto_id": number,"saidas": number | null,"saldo": number | null,"valor_em_estoque": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_orcamento": {
                  Row: {
                    "canal": string | null,"canal_id": number | null,"cliente_nome": string,"contato": string | null,"criado_em": string,"data_solicitacao": string,"frete": number,"id": number,"loja_id": number,"observacoes": string | null,"origem_id": string | null,"preco_unit": number,"projeto": string,"projeto_id": number,"qtd": number,"status": Database["impressao3d"]['Enums']["status_orcamento"],"subtotal": number | null,"tipo_canal": Database["impressao3d"]['Enums']["tipo_canal"] | null,"total": number | null,"validade_dias": number,"valido_ate": string | null,"vencido": boolean | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "orcamento_canal_id_fkey"
      columns: ["canal_id"]
isOneToOne: false
      referencedRelation: "canal"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orcamento_canal_id_fkey"
      columns: ["canal_id"]
isOneToOne: false
      referencedRelation: "v_projeto_preco_canal"
      referencedColumns: ["canal_id"]
    },{
      foreignKeyName: "orcamento_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "projeto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orcamento_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_estoque"
      referencedColumns: ["projeto_id"]
    },{
      foreignKeyName: "orcamento_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_projeto_custo"
      referencedColumns: ["projeto_id"]
    },{
      foreignKeyName: "orcamento_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_projeto_preco_canal"
      referencedColumns: ["projeto_id"]
    }
                  ]
                },"v_plate_custo": {
                  Row: {
                    "custo_energia": number | null,"custo_filamento": number | null,"custo_maquina": number | null,"gramas_total": number | null,"loja_id": number,"minutos_total": number | null,"nome": string,"ordem": number,"plate_id": number,"projeto_id": number,"repeticoes": number
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "plate_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "projeto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "plate_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_estoque"
      referencedColumns: ["projeto_id"]
    },{
      foreignKeyName: "plate_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_projeto_custo"
      referencedColumns: ["projeto_id"]
    },{
      foreignKeyName: "plate_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_projeto_preco_canal"
      referencedColumns: ["projeto_id"]
    }
                  ]
                },"v_projeto_custo": {
                  Row: {
                    "ativo": boolean,"canal": string | null,"criado_em": string,"custo_energia": number | null,"custo_extras": number | null,"custo_filamento": number | null,"custo_mao_obra": number | null,"custo_maquina": number | null,"custo_total": number | null,"custo_unit": number | null,"gramas": number | null,"link_makerworld": string | null,"loja_id": number,"lucro_por_hora": number | null,"lucro_unit": number | null,"margem_desejada": number | null,"margem_real": number | null,"minutos_impressao": number | null,"minutos_mao_obra": number | null,"nome": string,"nome_original": string | null,"preco_praticado": number | null,"preco_sugerido": number | null,"projeto_id": number,"qtd_plates": number | null,"taxa_fixa": number | null,"taxa_perc": number | null,"unidades": number
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_projeto_preco_canal": {
                  Row: {
                    "canal": string,"canal_id": number,"custo_unit": number | null,"loja_id": number,"lucro_unit": number | null,"margem_desejada": number | null,"nome": string,"preco_praticado": number | null,"preco_sugerido": number | null,"projeto_id": number,"taxa_fixa": number,"taxa_perc": number
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"v_venda_resultado": {
                  Row: {
                    "acerto_id": number | null,"baixa_estoque": boolean,"canal": string | null,"canal_id": number | null,"cliente": string | null,"custo": number | null,"custo_unit": number | null,"data": string,"evento_id": number | null,"forma_pagamento_id": number | null,"id": number,"loja_id": number,"lucro": number | null,"mes": string | null,"orcamento_id": number | null,"origem_id": string | null,"preco_unit": number,"projeto": string,"projeto_id": number,"qtd": number,"receita": number | null,"taxa_valor": number,"vendido_por": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "venda_canal_id_fkey"
      columns: ["canal_id"]
isOneToOne: false
      referencedRelation: "canal"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "venda_canal_id_fkey"
      columns: ["canal_id"]
isOneToOne: false
      referencedRelation: "v_projeto_preco_canal"
      referencedColumns: ["canal_id"]
    },{
      foreignKeyName: "venda_orcamento_id_fkey"
      columns: ["orcamento_id"]
isOneToOne: false
      referencedRelation: "orcamento"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "venda_orcamento_id_fkey"
      columns: ["orcamento_id"]
isOneToOne: false
      referencedRelation: "v_orcamento"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "venda_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "projeto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "venda_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_estoque"
      referencedColumns: ["projeto_id"]
    },{
      foreignKeyName: "venda_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_projeto_custo"
      referencedColumns: ["projeto_id"]
    },{
      foreignKeyName: "venda_projeto_id_fkey"
      columns: ["projeto_id"]
isOneToOne: false
      referencedRelation: "v_projeto_preco_canal"
      referencedColumns: ["projeto_id"]
    }
                  ]
                }
          }
          Functions: {
            "aprovar_orcamento":
{ Args: { "p_forma_pagamento_id"?: number,"p_orcamento_id": number }; Returns: number
                           },
"carregar_exemplo":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"duplicar_projeto":
{ Args: { "p_nome"?: string,"p_projeto_id": number }; Returns: number
                           },
"garantir_configuracao":
{ Args: { "p_loja_id"?: number }; Returns: undefined
                           }
          }
          Enums: {
            "material_filamento": "PLA"|"PETG"|"TPU"|"outro","origem_mov": "entrada"|"venda"|"ajuste"|"importacao","status_orcamento": "aberto"|"aprovado"|"recusado","tipo_canal": "whatsapp"|"instagram"|"feira"|"marketplace"|"outro"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "beads">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "beads": {
          Enums: {
            "canal_venda": ["feira", "encomenda", "whatsapp", "instagram", "marketplace"],"complexidade": ["baixa", "media", "alta"],"etapa_lote": ["separacao", "montagem", "ferro", "acabamento"],"origem_mov": ["compra", "lote", "venda", "ajuste"],"status_encomenda": ["orcamento", "confirmada", "em_producao", "pronta", "entregue", "cancelada"],"status_lote": ["planejado", "montando", "passando_ferro", "acabamento", "pronto", "cancelado"],"tamanho_bead": ["2.6mm", "5mm"],"tipo_produto": ["chaveiro", "ima", "quadro", "outro"]
          }
        },"core": {
          Enums: {
            
          }
        },"impressao3d": {
          Enums: {
            "material_filamento": ["PLA", "PETG", "TPU", "outro"],"origem_mov": ["entrada", "venda", "ajuste", "importacao"],"status_orcamento": ["aberto", "aprovado", "recusado"],"tipo_canal": ["whatsapp", "instagram", "feira", "marketplace", "outro"]
          }
        }
} as const
