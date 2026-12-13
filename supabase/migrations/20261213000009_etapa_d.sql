-- Etapa (d): cronômetro de produção, necessidade de beads por lote e lista de lotes.

-- Inicia o cronômetro de uma etapa. Para antes qualquer cronômetro da pessoa que esteja rodando.
create function beads.iniciar_cronometro(p_lote_id bigint, p_etapa beads.etapa_lote) returns bigint
language plpgsql security invoker set search_path = '' as $$
declare v_id bigint;
begin
  update beads.lote_tempo set fim = now()
   where criado_por = auth.uid() and fim is null and minutos_manual is null;
  insert into beads.lote_tempo (lote_id, etapa, inicio) values (p_lote_id, p_etapa, now()) returning id into v_id;
  -- planejado → montando ao começar a trabalhar
  update beads.lote_producao set status = 'montando' where id = p_lote_id and status = 'planejado';
  return v_id;
end $$;

create function beads.parar_cronometro() returns void
language sql security invoker set search_path = '' as $$
  update beads.lote_tempo set fim = now()
   where criado_por = auth.uid() and fim is null and minutos_manual is null;
$$;

-- Beads necessários por cor para cada lote ainda não concluído, contra o estoque atual
create view beads.v_lote_necessidade with (security_invoker) as
select l.id as lote_id, l.loja_id, vc.cor_id, c.nome as cor, c.hex,
       ceil(vc.qtd * l.qtd * (1 + coalesce(l.perc_perda, cfg.perc_perda_padrao)))::int as necessario,
       e.estoque_beads as estoque,
       e.estoque_beads >= ceil(vc.qtd * l.qtd * (1 + coalesce(l.perc_perda, cfg.perc_perda_padrao))) as suficiente
from beads.lote_producao l
join beads.configuracao cfg on cfg.loja_id = l.loja_id
join beads.produto p on p.id = l.produto_id
join beads.v_variacao_cor vc on vc.variacao_id = p.variacao_id
join beads.cor c on c.id = vc.cor_id
join beads.v_cor_estoque e on e.cor_id = vc.cor_id;

-- Lotes com nome do produto, minutos registrados e cronômetro rodando
create view beads.v_lote_lista with (security_invoker) as
select l.id as lote_id, l.loja_id, l.produto_id, pp.nome_produto, l.qtd, l.data, l.status, l.perc_perda,
       l.encomenda_id, l.concluido_em, l.observacoes,
       coalesce(t.minutos, 0) as minutos_total,
       t.rodando
from beads.lote_producao l
join beads.v_produto_preco pp on pp.produto_id = l.produto_id
left join (
  select lote_id, sum(minutos) as minutos,
         bool_or(fim is null and minutos_manual is null) as rodando
  from beads.lote_tempo group by lote_id
) t on t.lote_id = l.id;

grant select on beads.v_lote_necessidade, beads.v_lote_lista to authenticated;
revoke execute on function beads.iniciar_cronometro(bigint, beads.etapa_lote), beads.parar_cronometro() from public, anon;
grant execute on function beads.iniciar_cronometro(bigint, beads.etapa_lote), beads.parar_cronometro() to authenticated;

-- Ajustes manuais de produtos prontos guardam o motivo
alter table beads.movimento_produto add column obs text;
