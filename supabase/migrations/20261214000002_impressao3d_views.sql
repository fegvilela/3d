-- Impressão 3D · migration 2: views de custo, preço, orçamento, estoque e vendas
set search_path = impressao3d, core, public;

-- =====================================================================
-- VIEWS (security_invoker)
-- =====================================================================
create view v_plate_custo with (security_invoker) as
select pl.id as plate_id, pl.projeto_id, pl.loja_id, pl.nome, pl.ordem, pl.repeticoes,
       pl.minutos * pl.repeticoes                                             as minutos_total,
       coalesce(f.gramas, 0) * pl.repeticoes                                  as gramas_total,
       coalesce(f.custo, 0) * pl.repeticoes                                   as custo_filamento,
       pl.minutos * pl.repeticoes / 60 * coalesce(p.energia_hora, cfg.energia_hora) as custo_energia,
       pl.minutos * pl.repeticoes / 60 * coalesce(p.maquina_hora, cfg.maquina_hora) as custo_maquina
from plate pl
join projeto p on p.id = pl.projeto_id
join configuracao cfg on cfg.loja_id = pl.loja_id
left join (
  select pf.plate_id, sum(pf.gramas) as gramas,
         sum(pf.gramas / 1000 * coalesce(pf.preco_kg, fi.preco_kg, c.filamento_kg)) as custo
  from plate_filamento pf
  left join filamento fi on fi.id = pf.filamento_id
  join configuracao c on c.loja_id = pf.loja_id
  group by pf.plate_id
) f on f.plate_id = pl.id;

-- Custo e preço por projeto (a "planilha")
create view v_projeto_custo with (security_invoker) as
with pl as (
  select projeto_id, sum(repeticoes) as qtd_plates, sum(minutos_total) as minutos_impressao,
         sum(gramas_total) as gramas, sum(custo_filamento) as custo_filamento,
         sum(custo_energia) as custo_energia, sum(custo_maquina) as custo_maquina
  from v_plate_custo group by projeto_id
), mo as (
  select m.projeto_id, sum(m.minutos) as minutos_mao_obra,
         sum(m.minutos / 60 * coalesce(m.valor_hora, c.mao_obra_hora)) as custo_mao_obra
  from projeto_mao_obra m join configuracao c on c.loja_id = m.loja_id group by m.projeto_id
), ex as (
  select projeto_id, sum(valor_unit * qtd_por_unidade) as extras_por_unidade
  from projeto_extra group by projeto_id
), base as (
  select p.id as projeto_id, p.loja_id, p.nome, p.nome_original, p.link_makerworld, p.unidades, p.ativo, p.criado_em,
         ca.nome as canal, coalesce(p.taxa_perc, ca.taxa_perc, 0) as taxa_perc, coalesce(ca.taxa_fixa, 0) as taxa_fixa,
         coalesce(p.margem_desejada, cfg.margem_padrao) as margem_desejada, p.preco_praticado,
         coalesce(pl.qtd_plates, 0) as qtd_plates, coalesce(pl.minutos_impressao, 0) as minutos_impressao,
         coalesce(pl.gramas, 0) as gramas,
         coalesce(pl.custo_filamento, 0) as custo_filamento, coalesce(pl.custo_energia, 0) as custo_energia,
         coalesce(pl.custo_maquina, 0) as custo_maquina,
         coalesce(mo.minutos_mao_obra, 0) as minutos_mao_obra, coalesce(mo.custo_mao_obra, 0) as custo_mao_obra,
         coalesce(ex.extras_por_unidade, 0) * p.unidades as custo_extras
  from projeto p
  join configuracao cfg on cfg.loja_id = p.loja_id
  left join canal ca on ca.id = p.canal_id
  left join pl on pl.projeto_id = p.id
  left join mo on mo.projeto_id = p.id
  left join ex on ex.projeto_id = p.id
), t as (
  select *, custo_filamento + custo_energia + custo_maquina + custo_mao_obra + custo_extras as custo_total
  from base
)
select *,
  custo_total / unidades                                                                       as custo_unit,
  round((custo_total / unidades + taxa_fixa) / nullif(1 - margem_desejada - taxa_perc, 0), 2)  as preco_sugerido,
  preco_praticado - custo_total / unidades - preco_praticado * taxa_perc - taxa_fixa          as lucro_unit,
  (preco_praticado - custo_total / unidades - preco_praticado * taxa_perc - taxa_fixa)
    / nullif(preco_praticado, 0)                                                               as margem_real,
  (preco_praticado - custo_total / unidades - preco_praticado * taxa_perc - taxa_fixa)
    / nullif((minutos_impressao + minutos_mao_obra) / unidades / 60, 0)                         as lucro_por_hora
from t;

-- Preço sugerido do projeto em cada canal (comparar WhatsApp × Shopee etc.)
create view v_projeto_preco_canal with (security_invoker) as
select v.projeto_id, v.loja_id, v.nome, ca.id as canal_id, ca.nome as canal, ca.taxa_perc, ca.taxa_fixa,
       v.custo_unit, v.margem_desejada,
       round((v.custo_unit + ca.taxa_fixa) / nullif(1 - v.margem_desejada - ca.taxa_perc, 0), 2) as preco_sugerido,
       v.preco_praticado,
       v.preco_praticado * (1 - ca.taxa_perc) - ca.taxa_fixa - v.custo_unit as lucro_unit
from v_projeto_custo v join canal ca on ca.loja_id = v.loja_id and ca.ativo;

create view v_orcamento with (security_invoker) as
select o.*, p.nome as projeto, ca.nome as canal, ca.tipo as tipo_canal,
       o.preco_unit * o.qtd                         as subtotal,
       o.preco_unit * o.qtd + o.frete               as total,
       o.data_solicitacao + o.validade_dias         as valido_ate,
       o.status = 'aberto' and current_date > o.data_solicitacao + o.validade_dias as vencido
from orcamento o join projeto p on p.id = o.projeto_id left join canal ca on ca.id = o.canal_id;

create view v_estoque with (security_invoker) as
select p.id as projeto_id, p.loja_id, p.nome,
       coalesce(sum(m.qtd) filter (where m.qtd > 0), 0)  as entradas,
       coalesce(-sum(m.qtd) filter (where m.qtd < 0), 0) as saidas,
       coalesce(sum(m.qtd), 0)                           as saldo,
       coalesce(sum(m.qtd * m.custo_unit) filter (where m.qtd > 0)
                / nullif(sum(m.qtd) filter (where m.qtd > 0), 0), c.custo_unit) as custo_medio_estoque,
       coalesce(sum(m.qtd), 0) * coalesce(sum(m.qtd * m.custo_unit) filter (where m.qtd > 0)
                / nullif(sum(m.qtd) filter (where m.qtd > 0), 0), c.custo_unit) as valor_em_estoque,
       c.custo_unit as custo_atual_projeto,
       p.preco_praticado
from projeto p
join v_projeto_custo c on c.projeto_id = p.id
left join movimento_estoque m on m.projeto_id = p.id
group by p.id, c.custo_unit;

create view v_venda_resultado with (security_invoker) as
select v.*, p.nome as projeto, ca.nome as canal,
       v.qtd * v.preco_unit                                          as receita,
       v.qtd * coalesce(v.custo_unit, 0)                             as custo,
       v.qtd * v.preco_unit - v.taxa_valor - v.qtd * coalesce(v.custo_unit, 0) as lucro,
       date_trunc('month', v.data)::date                             as mes
from venda v join projeto p on p.id = v.projeto_id left join canal ca on ca.id = v.canal_id;
