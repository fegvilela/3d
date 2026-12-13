set search_path = beads, core, public;

-- =====================================================================
-- Funções de loja (dependem de beads.configuracao)
-- =====================================================================

-- Cria a loja, vira dono e já cria configuração e formas de pagamento
create function core.criar_loja(p_nome text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare v_id bigint;
begin
  insert into core.loja (nome) values (p_nome) returning id into v_id;
  insert into core.loja_membro (loja_id, user_id, papel) values (v_id, auth.uid(), 'dono');
  insert into beads.configuracao (loja_id) values (v_id);
  insert into core.forma_pagamento (loja_id, nome, taxa_perc) values
    (v_id, 'Pix', 0), (v_id, 'Dinheiro', 0), (v_id, 'Débito', 0.0199), (v_id, 'Crédito', 0.0499);
  return v_id;
end $$;

-- Dono adiciona outra pessoa (que já criou conta) pelo e-mail
create function core.adicionar_membro(p_loja_id bigint, p_email text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid;
begin
  if not exists (select 1 from core.loja_membro
                 where loja_id = p_loja_id and user_id = auth.uid() and papel = 'dono') then
    raise exception 'Só o dono da loja adiciona membros';
  end if;
  select id into v_user from auth.users where lower(email) = lower(p_email);
  if v_user is null then raise exception 'Nenhuma conta com o e-mail %', p_email; end if;
  insert into core.loja_membro (loja_id, user_id) values (p_loja_id, v_user) on conflict do nothing;
end $$;



-- Membros das lojas da pessoa logada, com e-mail (auth.users não é exposto pela API)
create function core.membros_da_loja() returns table (loja_id bigint, user_id uuid, email text, papel text)
language sql stable security definer set search_path = '' as $$
  select m.loja_id, m.user_id, u.email::text, m.papel
  from core.loja_membro m join auth.users u on u.id = m.user_id
  where m.loja_id in (select core.minhas_lojas())
  order by m.papel, u.email
$$;

-- =====================================================================
-- FUNÇÕES E TRIGGERS
-- =====================================================================

create function tg_compra_movimento() returns trigger language plpgsql set search_path = '' as $$
begin
  insert into beads.movimento_bead (loja_id, cor_id, data, qtd, origem, compra_id)
  values (new.loja_id, new.cor_id, new.data, new.qtd_beads, 'compra', new.id);
  return new;
end $$;
create trigger compra_movimento after insert on compra_bead for each row execute function tg_compra_movimento();

create function tg_modelo_padrao() returns trigger language plpgsql set search_path = '' as $$
begin
  insert into beads.modelo_variacao (loja_id, modelo_id, nome) values (new.loja_id, new.id, 'Padrão');
  return new;
end $$;
create trigger modelo_padrao after insert on modelo for each row execute function tg_modelo_padrao();

create function tg_venda_snapshot() returns trigger language plpgsql set search_path = '' as $$
declare fp core.forma_pagamento;
begin
  select * into fp from core.forma_pagamento where id = new.forma_pagamento_id;
  new.taxa_valor := coalesce(fp.taxa_perc, 0) * new.qtd * new.preco_unit + coalesce(fp.taxa_fixa, 0);
  select custo_total into new.custo_unit from beads.v_produto_preco where produto_id = new.produto_id;
  return new;
end $$;
create trigger venda_snapshot before insert on venda for each row execute function tg_venda_snapshot();

create function tg_venda_estoque() returns trigger language plpgsql set search_path = '' as $$
begin
  insert into beads.movimento_produto (loja_id, produto_id, data, qtd, origem, venda_id)
  values (new.loja_id, new.produto_id, new.data, -new.qtd, 'venda', new.id);
  return new;
end $$;
create trigger venda_estoque after insert on venda for each row execute function tg_venda_estoque();

-- Concluir lote: baixa beads (com perda) e acabamentos, soma produtos prontos. Idempotente.
create function concluir_lote(p_lote_id bigint) returns void
language plpgsql security invoker set search_path = '' as $$
declare l beads.lote_producao; perda numeric;
begin
  select * into l from beads.lote_producao where id = p_lote_id for update;
  if not found then raise exception 'Lote % não encontrado', p_lote_id; end if;
  if l.status = 'pronto' then return; end if;

  select coalesce(l.perc_perda, perc_perda_padrao) into perda from beads.configuracao where loja_id = l.loja_id;

  insert into beads.movimento_bead (loja_id, cor_id, qtd, origem, lote_id)
  select l.loja_id, vc.cor_id, -ceil(vc.qtd * l.qtd * (1 + perda)), 'lote', l.id
  from beads.produto p join beads.v_variacao_cor vc on vc.variacao_id = p.variacao_id
  where p.id = l.produto_id;

  insert into beads.movimento_acabamento (loja_id, acabamento_id, qtd, origem, lote_id)
  select l.loja_id, pa.acabamento_id, -ceil(pa.qtd * l.qtd), 'lote', l.id
  from beads.produto_acabamento pa where pa.produto_id = l.produto_id;

  insert into beads.movimento_produto (loja_id, produto_id, qtd, origem, lote_id)
  values (l.loja_id, l.produto_id, l.qtd, 'lote', l.id);

  update beads.lote_producao set status = 'pronto', concluido_em = now() where id = l.id;
end $$;

create function reabrir_lote(p_lote_id bigint) returns void language sql security invoker set search_path = '' as $$
  delete from beads.movimento_bead       where lote_id = p_lote_id;
  delete from beads.movimento_acabamento where lote_id = p_lote_id;
  delete from beads.movimento_produto    where lote_id = p_lote_id;
  update beads.lote_producao set status = 'acabamento', concluido_em = null where id = p_lote_id;
$$;

-- Fecha o acerto: marca todas as vendas em aberto da loja
create function fechar_acerto(p_obs text default null) returns bigint
language plpgsql security invoker set search_path = '' as $$
declare v_id bigint;
begin
  insert into core.acerto (observacoes) values (p_obs) returning id into v_id;
  update beads.venda set acerto_id = v_id where acerto_id is null and loja_id = core.loja_atual();
  return v_id;
end $$;
