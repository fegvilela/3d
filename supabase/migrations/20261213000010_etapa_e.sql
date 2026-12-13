-- Etapa (e): encomendas, entrega, feiras e histórico de acertos.

-- Resumo de cada encomenda
create view beads.v_encomenda_resumo with (security_invoker) as
select e.id as encomenda_id, e.loja_id, e.cliente_nome, e.contato, e.data_pedido, e.prazo, e.status,
       e.sinal_pago, e.observacoes,
       coalesce(i.total, 0) as total_itens,
       coalesce(i.total, 0) - e.sinal_pago as saldo,
       coalesce(i.pecas, 0)::int as pecas,
       coalesce(l.prontas, 0)::int as pecas_prontas
from beads.encomenda e
left join (select encomenda_id, sum(qtd * preco_unit) total, sum(qtd) pecas from beads.encomenda_item group by 1) i
  on i.encomenda_id = e.id
left join (select encomenda_id, sum(qtd) prontas from beads.lote_producao where status = 'pronto' group by 1) l
  on l.encomenda_id = e.id;

-- Mantém encomenda.valor_total igual à soma dos itens
create function beads.tg_encomenda_total() returns trigger
language plpgsql set search_path = '' as $$
declare v_id bigint := coalesce(new.encomenda_id, old.encomenda_id);
begin
  update beads.encomenda set valor_total =
    coalesce((select sum(qtd * preco_unit) from beads.encomenda_item where encomenda_id = v_id), 0)
  where id = v_id;
  return null;
end $$;
create trigger encomenda_total after insert or update or delete on beads.encomenda_item
for each row execute function beads.tg_encomenda_total();

-- Entrega: vira venda (canal encomenda) para cada item com produto e marca como entregue
create function beads.entregar_encomenda(p_encomenda_id bigint, p_forma_pagamento_id bigint) returns int
language plpgsql security invoker set search_path = '' as $$
declare v_n int;
begin
  if exists (select 1 from beads.encomenda where id = p_encomenda_id and status = 'entregue') then
    raise exception 'Essa encomenda já foi entregue';
  end if;
  insert into beads.venda (produto_id, qtd, preco_unit, forma_pagamento_id, canal, encomenda_id)
  select produto_id, qtd, preco_unit, p_forma_pagamento_id, 'encomenda', p_encomenda_id
  from beads.encomenda_item where encomenda_id = p_encomenda_id and produto_id is not null;
  get diagnostics v_n = row_count;
  update beads.encomenda set status = 'entregue' where id = p_encomenda_id;
  return v_n;
end $$;

-- Histórico de acertos com os totais das vendas de cada um
create view beads.v_acerto_historico with (security_invoker) as
select a.id as acerto_id, a.loja_id, a.data, a.observacoes,
       count(v.id)::int as vendas, coalesce(sum(v.receita), 0) as receita,
       coalesce(sum(v.custo), 0) as custo_reembolso, coalesce(sum(v.lucro), 0) as lucro,
       round(coalesce(sum(v.lucro), 0) * cfg.divisao_lucro_perc, 2) as lucro_quem_vende,
       round(coalesce(sum(v.lucro), 0) * (1 - cfg.divisao_lucro_perc), 2) as lucro_quem_produz
from core.acerto a
join beads.configuracao cfg on cfg.loja_id = a.loja_id
left join beads.v_venda_resultado v on v.acerto_id = a.id
group by a.id, cfg.divisao_lucro_perc;

create function beads.desfazer_acerto(p_acerto_id bigint) returns void
language sql security invoker set search_path = '' as $$
  update beads.venda set acerto_id = null where acerto_id = p_acerto_id;
  delete from core.acerto where id = p_acerto_id;
$$;

-- Vendas com nome do produto e forma de pagamento (listas)
create view beads.v_venda_lista with (security_invoker) as
select v.id as venda_id, v.loja_id, v.data, v.produto_id, pp.nome_produto, v.qtd, v.preco_unit,
       v.qtd * v.preco_unit as receita, v.taxa_valor, v.qtd * v.custo_unit as custo,
       v.qtd * v.preco_unit - v.taxa_valor - v.qtd * v.custo_unit as lucro,
       v.canal, v.evento_id, v.encomenda_id, v.acerto_id, fp.nome as forma_pagamento
from beads.venda v
join beads.v_produto_preco pp on pp.produto_id = v.produto_id
left join core.forma_pagamento fp on fp.id = v.forma_pagamento_id;

grant select on beads.v_encomenda_resumo, beads.v_acerto_historico, beads.v_venda_lista to authenticated;
revoke execute on function beads.entregar_encomenda(bigint, bigint), beads.desfazer_acerto(bigint), beads.tg_encomenda_total() from public, anon;
grant execute on function beads.entregar_encomenda(bigint, bigint), beads.desfazer_acerto(bigint) to authenticated;
