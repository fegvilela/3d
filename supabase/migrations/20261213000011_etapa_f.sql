-- Etapa (f): dashboard.

-- Por mês: vendas, horas de produção, custos de feira e lucro por hora trabalhada
create view beads.v_dashboard_mes with (security_invoker) as
with vendas as (
  select loja_id, mes, sum(receita) faturamento, sum(lucro) lucro_vendas, sum(qtd) itens
  from beads.v_venda_resultado group by 1, 2
), horas as (
  select l.loja_id, date_trunc('month', l.data)::date mes, sum(t.minutos) / 60 horas
  from beads.lote_tempo t join beads.lote_producao l on l.id = t.lote_id
  where t.minutos is not null group by 1, 2
), feiras as (
  select r.loja_id, date_trunc('month', r.data)::date mes, sum(r.custo_evento) custo_feiras
  from beads.v_evento_resultado r group by 1, 2
), meses as (
  select loja_id, mes from vendas union select loja_id, mes from horas union select loja_id, mes from feiras
)
select m.loja_id, m.mes,
       coalesce(v.faturamento, 0) as faturamento,
       coalesce(v.lucro_vendas, 0) as lucro_vendas,
       coalesce(f.custo_feiras, 0) as custo_feiras,
       coalesce(v.lucro_vendas, 0) - coalesce(f.custo_feiras, 0) as lucro_liquido,
       coalesce(v.itens, 0)::int as itens,
       round(coalesce(h.horas, 0), 2) as horas_producao,
       round((coalesce(v.lucro_vendas, 0) - coalesce(f.custo_feiras, 0)) / nullif(h.horas, 0), 2) as lucro_por_hora
from meses m
left join vendas v on v.loja_id = m.loja_id and v.mes = m.mes
left join horas h on h.loja_id = m.loja_id and h.mes = m.mes
left join feiras f on f.loja_id = m.loja_id and f.mes = m.mes;

-- Desempenho real de cada produto nas vendas (lucro por hora usa o tempo médio por unidade)
create view beads.v_produto_desempenho with (security_invoker) as
select r.produto_id, r.loja_id, r.nome_produto, r.unidades, r.receita, r.lucro,
       round(r.lucro / nullif(r.unidades, 0), 2) as lucro_medio_un,
       pp.minutos_un,
       round(r.lucro / nullif(r.unidades * pp.minutos_un / 60, 0), 2) as lucro_por_hora_real,
       r.lucro_por_hora as lucro_por_hora_tabela
from beads.v_produto_ranking r
join beads.v_produto_preco pp on pp.produto_id = r.produto_id;

grant select on beads.v_dashboard_mes, beads.v_produto_desempenho to authenticated;
