-- Core · vendas, feiras e acertos unificados (beads + 3D). Aprovado pela Fe em 2026-12-13.
-- 1. A % de divisão do lucro passa a ser uma só por loja, em core.loja (sai de beads.configuracao).
-- 2. core.v_venda junta as vendas dos dois apps; acerto, feira e dashboard combinados leem dela.
-- 3. core.fechar_acerto / core.desfazer_acerto marcam as duas tabelas de venda.
--    beads.fechar_acerto / beads.desfazer_acerto continuam existindo e chamam as do core (telas atuais seguem funcionando).
-- 4. core.criar_loja passa a criar também a configuração e os canais do 3D.

-- ---------------------------------------------------------------------
-- 1) % de divisão no core
-- ---------------------------------------------------------------------
alter table core.loja   add column divisao_lucro_perc numeric(5,4) not null default 0.50
  check (divisao_lucro_perc between 0 and 1);
alter table core.acerto add column divisao_lucro_perc numeric(5,4);   -- % usada no acerto (snapshot)

update core.loja l set divisao_lucro_perc = c.divisao_lucro_perc
from beads.configuracao c where c.loja_id = l.id;
update core.acerto a set divisao_lucro_perc = l.divisao_lucro_perc
from core.loja l where l.id = a.loja_id and a.divisao_lucro_perc is null;

-- Qualquer membro (não só o dono) pode mudar a % — como era em beads.configuracao
create function core.definir_divisao_lucro(p_perc numeric, p_loja_id bigint default core.loja_atual()) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_loja_id not in (select core.minhas_lojas()) then raise exception 'Loja de outra pessoa'; end if;
  if p_perc < 0 or p_perc > 1 then raise exception 'A divisão precisa ficar entre 0%% e 100%%'; end if;
  update core.loja set divisao_lucro_perc = p_perc where id = p_loja_id;
end $$;

-- Views dos beads que liam a % de beads.configuracao passam a ler do core (mesmas colunas)
drop view beads.v_acerto_aberto;
create view beads.v_acerto_aberto with (security_invoker) as
select vr.loja_id, count(*) as vendas, sum(vr.receita) as receita, sum(vr.taxa_valor) as taxas,
       sum(vr.custo) as custo_reembolso, sum(vr.lucro) as lucro,
       round(sum(vr.lucro) * l.divisao_lucro_perc, 2) as lucro_quem_vende,
       round(sum(vr.lucro) * (1 - l.divisao_lucro_perc), 2) as lucro_quem_produz
from beads.v_venda_resultado vr join core.loja l on l.id = vr.loja_id
where vr.acerto_id is null
group by vr.loja_id, l.divisao_lucro_perc;

drop view beads.v_acerto_historico;
create view beads.v_acerto_historico with (security_invoker) as
select a.id as acerto_id, a.loja_id, a.data, a.observacoes,
       count(v.id)::int as vendas, coalesce(sum(v.receita), 0) as receita,
       coalesce(sum(v.custo), 0) as custo_reembolso, coalesce(sum(v.lucro), 0) as lucro,
       round(coalesce(sum(v.lucro), 0) * coalesce(a.divisao_lucro_perc, l.divisao_lucro_perc), 2) as lucro_quem_vende,
       round(coalesce(sum(v.lucro), 0) * (1 - coalesce(a.divisao_lucro_perc, l.divisao_lucro_perc)), 2) as lucro_quem_produz
from core.acerto a
join core.loja l on l.id = a.loja_id
left join beads.v_venda_resultado v on v.acerto_id = a.id
group by a.id, l.divisao_lucro_perc;

alter table beads.configuracao drop column divisao_lucro_perc;

-- ---------------------------------------------------------------------
-- 2) Todas as vendas da loja (beads ∪ 3D)
-- ---------------------------------------------------------------------
create view core.v_venda with (security_invoker) as
select 'beads'::text as app, v.id as venda_id, v.loja_id, v.data, v.mes, vp.nome_produto as item,
       v.qtd, v.preco_unit, v.receita, v.taxa_valor, v.custo, v.lucro,
       v.canal::text as canal, v.forma_pagamento_id, v.evento_id, v.acerto_id, v.vendido_por
from beads.v_venda_resultado v join beads.v_produto_preco vp on vp.produto_id = v.produto_id
union all
select '3d', v.id, v.loja_id, v.data, v.mes, v.projeto,
       v.qtd, v.preco_unit, v.receita, v.taxa_valor, v.custo, v.lucro,
       v.canal, v.forma_pagamento_id, v.evento_id, v.acerto_id, v.vendido_por
from impressao3d.v_venda_resultado v;

-- Acerto em aberto: custo volta para quem produz (separado por app), lucro dividido pela %
create view core.v_acerto_aberto with (security_invoker) as
select v.loja_id, count(*) as vendas, sum(v.qtd) as unidades, sum(v.receita) as receita, sum(v.taxa_valor) as taxas,
       coalesce(sum(v.custo) filter (where v.app = 'beads'), 0) as custo_beads,
       coalesce(sum(v.custo) filter (where v.app = '3d'), 0)    as custo_3d,
       sum(v.custo) as custo_reembolso,
       sum(v.lucro) as lucro,
       l.divisao_lucro_perc,
       round(sum(v.lucro) * l.divisao_lucro_perc, 2)       as lucro_quem_vende,
       round(sum(v.lucro) * (1 - l.divisao_lucro_perc), 2) as lucro_quem_produz,
       round(sum(v.custo) + sum(v.lucro) * (1 - l.divisao_lucro_perc), 2) as total_quem_produz
from core.v_venda v join core.loja l on l.id = v.loja_id
where v.acerto_id is null
group by v.loja_id, l.divisao_lucro_perc;

create view core.v_acerto_resumo with (security_invoker) as
select a.id as acerto_id, a.loja_id, a.data, a.observacoes,
       coalesce(a.divisao_lucro_perc, l.divisao_lucro_perc) as divisao_lucro_perc,
       count(v.venda_id)::int as vendas, coalesce(sum(v.receita), 0) as receita,
       coalesce(sum(v.custo) filter (where v.app = 'beads'), 0) as custo_beads,
       coalesce(sum(v.custo) filter (where v.app = '3d'), 0)    as custo_3d,
       coalesce(sum(v.lucro), 0) as lucro,
       round(coalesce(sum(v.lucro), 0) * coalesce(a.divisao_lucro_perc, l.divisao_lucro_perc), 2) as lucro_quem_vende,
       round(coalesce(sum(v.lucro), 0) * (1 - coalesce(a.divisao_lucro_perc, l.divisao_lucro_perc)), 2) as lucro_quem_produz
from core.acerto a
join core.loja l on l.id = a.loja_id
left join core.v_venda v on v.acerto_id = a.id
group by a.id, l.divisao_lucro_perc;

-- Resultado da feira com beads e 3D juntos (itens levados: só beads, que usa evento_item)
create view core.v_evento_resultado with (security_invoker) as
select e.id as evento_id, e.loja_id, e.nome, e.data, e.local, e.encerrado,
       coalesce(sum(v.qtd), 0)::int as itens_vendidos,
       coalesce(sum(v.receita) filter (where v.app = 'beads'), 0) as faturamento_beads,
       coalesce(sum(v.receita) filter (where v.app = '3d'), 0)    as faturamento_3d,
       coalesce(sum(v.receita), 0) as faturamento,
       coalesce(sum(v.lucro), 0)   as lucro_vendas,
       e.taxa_fixa + e.taxa_perc * coalesce(sum(v.receita), 0) + e.outros_custos as custo_evento,
       coalesce(sum(v.lucro), 0) - (e.taxa_fixa + e.taxa_perc * coalesce(sum(v.receita), 0) + e.outros_custos) as resultado
from core.evento e left join core.v_venda v on v.evento_id = e.id
group by e.id;

create view core.v_dashboard_mensal with (security_invoker) as
select loja_id, mes, app, sum(receita) as faturamento, sum(lucro) as lucro, sum(qtd)::int as itens
from core.v_venda group by loja_id, mes, app;

-- ---------------------------------------------------------------------
-- 3) Fechar e desfazer acerto marcando as duas tabelas de venda
-- ---------------------------------------------------------------------
create function core.fechar_acerto(p_obs text default null) returns bigint
language plpgsql security invoker set search_path = '' as $$
declare v_id bigint; v_loja bigint := core.loja_atual();
begin
  if not exists (select 1 from core.v_venda where loja_id = v_loja and acerto_id is null) then
    raise exception 'Nenhuma venda em aberto para acertar';
  end if;
  insert into core.acerto (loja_id, observacoes, divisao_lucro_perc)
  select v_loja, p_obs, divisao_lucro_perc from core.loja where id = v_loja
  returning id into v_id;
  update beads.venda       set acerto_id = v_id where acerto_id is null and loja_id = v_loja;
  update impressao3d.venda set acerto_id = v_id where acerto_id is null and loja_id = v_loja;
  return v_id;
end $$;

create function core.desfazer_acerto(p_acerto_id bigint) returns void
language sql security invoker set search_path = '' as $$
  update beads.venda       set acerto_id = null where acerto_id = p_acerto_id;
  update impressao3d.venda set acerto_id = null where acerto_id = p_acerto_id;
  delete from core.acerto where id = p_acerto_id;
$$;

-- Compatibilidade: as telas atuais chamam as funções do schema beads
create or replace function beads.fechar_acerto(p_obs text default null) returns bigint
language sql security invoker set search_path = '' as $$ select core.fechar_acerto(p_obs) $$;

create or replace function beads.desfazer_acerto(p_acerto_id bigint) returns void
language sql security invoker set search_path = '' as $$ select core.desfazer_acerto(p_acerto_id) $$;

-- ---------------------------------------------------------------------
-- 4) Loja nova já cria a configuração e os canais do 3D
-- ---------------------------------------------------------------------
create or replace function core.criar_loja(p_nome text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare v_id bigint;
begin
  insert into core.loja (nome) values (p_nome) returning id into v_id;
  insert into core.loja_membro (loja_id, user_id, papel) values (v_id, auth.uid(), 'dono');
  insert into beads.configuracao (loja_id) values (v_id);
  perform impressao3d.garantir_configuracao(v_id);
  insert into core.forma_pagamento (loja_id, nome, taxa_perc) values
    (v_id, 'Pix', 0), (v_id, 'Dinheiro', 0), (v_id, 'Débito', 0.0199), (v_id, 'Crédito', 0.0499);
  return v_id;
end $$;

-- Lojas que já existem (a loja de produção, criada no app de beads)
select impressao3d.garantir_configuracao(id) from core.loja;

-- ---------------------------------------------------------------------
-- Permissões
-- ---------------------------------------------------------------------
revoke execute on function core.fechar_acerto(text), core.desfazer_acerto(bigint),
  core.definir_divisao_lucro(numeric, bigint) from public, anon;
grant execute on function core.fechar_acerto(text), core.desfazer_acerto(bigint),
  core.definir_divisao_lucro(numeric, bigint) to authenticated;
grant select on core.v_venda, core.v_acerto_aberto, core.v_acerto_resumo, core.v_evento_resultado,
  core.v_dashboard_mensal, beads.v_acerto_aberto, beads.v_acerto_historico to authenticated;
