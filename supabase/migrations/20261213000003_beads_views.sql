set search_path = beads, core, public;

-- =====================================================================
-- VIEWS (security_invoker: o RLS de quem consulta vale dentro da view)
-- =====================================================================

create view v_cor_estoque with (security_invoker) as
select c.id as cor_id, c.loja_id, c.nome, c.hex, c.marca, c.tamanho,
       coalesce(m.saldo, 0) as estoque_beads,
       round(coalesce(m.saldo, 0) / coalesce(c.beads_por_grama,
             case c.tamanho when '5mm' then cfg.beads_por_grama_5mm else cfg.beads_por_grama_2_6mm end), 1) as estoque_g,
       coalesce(p.valor / nullif(p.qtd, 0), 0) as custo_por_bead,
       c.estoque_minimo,
       coalesce(m.saldo, 0) < c.estoque_minimo as estoque_baixo
from cor c
join configuracao cfg on cfg.loja_id = c.loja_id
left join (select cor_id, sum(qtd) saldo from movimento_bead group by cor_id) m on m.cor_id = c.id
left join (select cor_id, sum(valor_pago) valor, sum(qtd_beads) qtd from compra_bead group by cor_id) p on p.cor_id = c.id;

-- Preço por mil beads em cada compra, com o link do anúncio (comparar fornecedores)
create view v_compra_bead_preco with (security_invoker) as
select cb.*, c.nome as cor, round(cb.valor_pago / cb.qtd_beads * 1000, 2) as preco_por_mil,
       row_number() over (partition by cb.cor_id order by cb.data desc, cb.id desc) = 1 as ultima_compra
from compra_bead cb join cor c on c.id = cb.cor_id;

-- Receita de cores de cada variação, com as trocas aplicadas
create view v_variacao_cor with (security_invoker) as
select v.id as variacao_id, coalesce(t.cor_destino_id, mc.cor_id) as cor_id, sum(mc.qtd)::int as qtd
from modelo_variacao v
join modelo_cor mc on mc.modelo_id = v.modelo_id
left join variacao_troca t on t.variacao_id = v.id and t.cor_origem_id = mc.cor_id
group by 1, 2;

create view v_acabamento_estoque with (security_invoker) as
select a.id as acabamento_id, a.loja_id, a.nome, a.custo_unitario, a.estoque_minimo,
       coalesce(sum(m.qtd), 0) as estoque,
       coalesce(sum(m.qtd), 0) < a.estoque_minimo as estoque_baixo
from acabamento a left join movimento_acabamento m on m.acabamento_id = a.id
group by a.id;

-- Minutos por unidade: média real dos lotes prontos do produto, senão estimado do modelo + extra do formato
create view v_produto_tempo with (security_invoker) as
select p.id as produto_id,
       coalesce(r.min_un, m.minutos_estimados_un + p.minutos_extra_un, 0) as minutos_un,
       r.min_un is not null as tempo_real
from produto p
join modelo_variacao v on v.id = p.variacao_id
join modelo m on m.id = v.modelo_id
left join (
  select l.produto_id, sum(tt.minutos) / sum(l.qtd) as min_un
  from lote_producao l
  join (select lote_id, sum(minutos) minutos from lote_tempo group by lote_id) tt on tt.lote_id = l.id
  where l.status = 'pronto'
  group by l.produto_id
) r on r.produto_id = p.id;

-- Precificação por produto (tela de resumo)
create view v_produto_preco with (security_invoker) as
with mat as (
  select vc.variacao_id, sum(vc.qtd) as total_beads, sum(vc.qtd * e.custo_por_bead) as material_bruto
  from v_variacao_cor vc join v_cor_estoque e on e.cor_id = vc.cor_id
  group by vc.variacao_id
), acab as (
  select pa.produto_id, sum(pa.qtd * a.custo_unitario) as acabamento
  from produto_acabamento pa join acabamento a on a.id = pa.acabamento_id
  group by pa.produto_id
), base as (
  select p.id as produto_id, p.loja_id, m.id as modelo_id, m.nome as modelo, v.nome as variacao, p.tipo,
         m.nome || case when v.nome <> 'Padrão' then ' ' || v.nome else '' end || ' (' ||
           case p.tipo when 'ima' then 'ímã' else p.tipo::text end || ')' as nome_produto,
         coalesce(mat.total_beads, 0) as total_beads,
         coalesce(mat.material_bruto, 0) * (1 + cfg.perc_perda_padrao) as custo_material,
         coalesce(acab.acabamento, 0) as custo_acabamento,
         t.minutos_un, t.tempo_real,
         t.minutos_un / 60 * cfg.valor_hora as custo_mao_obra,
         cfg.indireto_tipo, cfg.indireto_valor, cfg.taxa_venda_padrao,
         coalesce(p.margem_desejada, cfg.margem_padrao) as margem_desejada,
         p.preco_praticado
  from produto p
  join modelo_variacao v on v.id = p.variacao_id
  join modelo m on m.id = v.modelo_id
  join configuracao cfg on cfg.loja_id = p.loja_id
  join v_produto_tempo t on t.produto_id = p.id
  left join mat on mat.variacao_id = v.id
  left join acab on acab.produto_id = p.id
), c as (
  select *, case when indireto_tipo = 'fixo' then indireto_valor
                 else (custo_material + custo_acabamento + custo_mao_obra) * indireto_valor end as custo_indireto
  from base
), t as (
  select *, custo_material + custo_acabamento + custo_mao_obra + custo_indireto as custo_total from c
)
select *,
  round(custo_total / nullif(1 - margem_desejada - taxa_venda_padrao, 0), 2)               as preco_sugerido,
  preco_praticado * (1 - taxa_venda_padrao) - custo_total                                   as lucro_un,
  (preco_praticado * (1 - taxa_venda_padrao) - custo_total) / nullif(preco_praticado, 0)    as margem_real,
  (preco_praticado * (1 - taxa_venda_padrao) - custo_total) / nullif(minutos_un / 60, 0)    as lucro_por_hora
from t;

-- Custo real do lote (perda e tempo do próprio lote)
create view v_lote_custo with (security_invoker) as
select l.id as lote_id, l.produto_id, p.nome_produto, l.qtd, l.status,
       coalesce(l.perc_perda, cfg.perc_perda_padrao) as perc_perda,
       p.total_beads * l.qtd as beads_previstos,
       ceil(p.total_beads * l.qtd * (1 + coalesce(l.perc_perda, cfg.perc_perda_padrao))) as beads_consumidos,
       coalesce(tt.minutos, 0) as minutos_total,
       coalesce(tt.minutos, 0) / l.qtd as minutos_un,
       p.custo_material / (1 + cfg.perc_perda_padrao) * (1 + coalesce(l.perc_perda, cfg.perc_perda_padrao)) * l.qtd
         + p.custo_acabamento * l.qtd
         + coalesce(tt.minutos, 0) / 60 * cfg.valor_hora as custo_total_lote
from lote_producao l
join configuracao cfg on cfg.loja_id = l.loja_id
join v_produto_preco p on p.produto_id = l.produto_id
left join (select lote_id, sum(minutos) minutos from lote_tempo group by lote_id) tt on tt.lote_id = l.id;

create view v_produto_estoque with (security_invoker) as
select p.produto_id, p.loja_id, p.nome_produto, p.tipo, coalesce(sum(mp.qtd), 0) as estoque
from v_produto_preco p left join movimento_produto mp on mp.produto_id = p.produto_id
group by p.produto_id, p.loja_id, p.nome_produto, p.tipo;

create view v_venda_resultado with (security_invoker) as
select v.*, v.qtd * v.preco_unit as receita,
       v.qtd * v.custo_unit as custo,
       v.qtd * v.preco_unit - v.taxa_valor - v.qtd * v.custo_unit as lucro,
       date_trunc('month', v.data)::date as mes
from venda v;

create view v_evento_resultado with (security_invoker) as
select e.id as evento_id, e.loja_id, e.nome, e.data,
       coalesce(li.levados, 0) as itens_levados,
       coalesce(sum(vr.qtd), 0) as itens_vendidos,
       coalesce(li.levados, 0) - coalesce(sum(vr.qtd), 0) as itens_voltaram,
       coalesce(sum(vr.receita), 0) as faturamento,
       coalesce(sum(vr.lucro), 0) as lucro_vendas,
       e.taxa_fixa + e.taxa_perc * coalesce(sum(vr.receita), 0) + e.outros_custos as custo_evento,
       coalesce(sum(vr.lucro), 0) - (e.taxa_fixa + e.taxa_perc * coalesce(sum(vr.receita), 0) + e.outros_custos) as resultado
from core.evento e
left join v_venda_resultado vr on vr.evento_id = e.id
left join (select evento_id, sum(qtd_levada) levados from evento_item group by evento_id) li on li.evento_id = e.id
group by e.id, li.levados;

-- Acerto em aberto: custo volta para quem produz, lucro dividido pela %
create view v_acerto_aberto with (security_invoker) as
select vr.loja_id, count(*) as vendas, sum(vr.receita) as receita, sum(vr.taxa_valor) as taxas,
       sum(vr.custo) as custo_reembolso, sum(vr.lucro) as lucro,
       round(sum(vr.lucro) * cfg.divisao_lucro_perc, 2) as lucro_quem_vende,
       round(sum(vr.lucro) * (1 - cfg.divisao_lucro_perc), 2) as lucro_quem_produz
from v_venda_resultado vr join configuracao cfg on cfg.loja_id = vr.loja_id
where vr.acerto_id is null
group by vr.loja_id, cfg.divisao_lucro_perc;

create view v_dashboard_mensal with (security_invoker) as
select loja_id, mes, sum(receita) as faturamento, sum(lucro) as lucro, sum(qtd) as itens
from v_venda_resultado group by loja_id, mes;

create view v_produto_ranking with (security_invoker) as
select p.produto_id, p.loja_id, p.nome_produto,
       coalesce(sum(vr.qtd), 0) as unidades, coalesce(sum(vr.receita), 0) as receita,
       coalesce(sum(vr.lucro), 0) as lucro, p.lucro_por_hora
from v_produto_preco p left join v_venda_resultado vr on vr.produto_id = p.produto_id
group by p.produto_id, p.loja_id, p.nome_produto, p.lucro_por_hora;
