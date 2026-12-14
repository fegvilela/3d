-- Impressão 3D · migration 3: funções e triggers
set search_path = impressao3d, core, public;

-- =====================================================================
-- FUNÇÕES E TRIGGERS
-- =====================================================================
-- Cria configuração e canais padrão da loja (idempotente). Chamada por core.criar_loja e pelo app.
create function garantir_configuracao(p_loja_id bigint default core.loja_atual()) returns void
language plpgsql security invoker set search_path = '' as $$
declare v_loja bigint := p_loja_id;
begin
  if v_loja is null then raise exception 'Crie a loja antes'; end if;
  insert into impressao3d.configuracao (loja_id) values (v_loja) on conflict do nothing;
  insert into impressao3d.canal (loja_id, nome, tipo, ordem) values
    (v_loja, 'Venda direta (WhatsApp)',  'whatsapp',    1),
    (v_loja, 'Venda direta (Instagram)', 'instagram',   2),
    (v_loja, 'Estoque para feiras',      'feira',       3),
    (v_loja, 'Shopee',                   'marketplace', 4),
    (v_loja, 'Mercado Livre',            'marketplace', 5),
    (v_loja, 'Amazon',                   'marketplace', 6)
  on conflict (loja_id, nome) do nothing;
end $$;

-- Projeto novo já nasce com 1 plate, Modelagem, Mão de obra e Embalagem (como no app atual)
create function tg_projeto_padrao() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.origem_id is not null then return new; end if;   -- importação traz os próprios itens
  insert into impressao3d.plate (loja_id, projeto_id) values (new.loja_id, new.id);
  insert into impressao3d.projeto_mao_obra (loja_id, projeto_id, nome) values
    (new.loja_id, new.id, 'Modelagem'), (new.loja_id, new.id, 'Mão de obra');
  insert into impressao3d.projeto_extra (loja_id, projeto_id, nome) values (new.loja_id, new.id, 'Embalagem');
  return new;
end $$;
create trigger projeto_padrao after insert on projeto for each row execute function tg_projeto_padrao();

create function tg_projeto_atualizado() returns trigger language plpgsql set search_path = '' as $$
begin new.atualizado_em := now(); return new; end $$;
create trigger projeto_atualizado before update on projeto for each row execute function tg_projeto_atualizado();

-- Snapshot: taxa (forma de pagamento + canal) e custo unitário do momento da venda
create function tg_venda_snapshot() returns trigger language plpgsql set search_path = '' as $$
declare fp core.forma_pagamento; ca impressao3d.canal;
begin
  select * into fp from core.forma_pagamento where id = new.forma_pagamento_id;
  select * into ca from impressao3d.canal where id = new.canal_id;
  new.taxa_valor := round((coalesce(fp.taxa_perc, 0) + coalesce(ca.taxa_perc, 0)) * new.qtd * new.preco_unit
                    + coalesce(fp.taxa_fixa, 0) + coalesce(ca.taxa_fixa, 0) * new.qtd, 2);
  if new.custo_unit is null and new.baixa_estoque then
    select custo_medio_estoque into new.custo_unit from impressao3d.v_estoque where projeto_id = new.projeto_id;
  end if;
  if new.custo_unit is null then
    select custo_unit into new.custo_unit from impressao3d.v_projeto_custo where projeto_id = new.projeto_id;
  end if;
  return new;
end $$;

-- Entrada no estoque congela o custo do projeto naquele dia (regra do app atual)
create function tg_entrada_custo() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.qtd > 0 and new.custo_unit is null then
    select custo_unit into new.custo_unit from impressao3d.v_projeto_custo where projeto_id = new.projeto_id;
  end if;
  return new;
end $$;
create trigger entrada_custo before insert on movimento_estoque for each row execute function tg_entrada_custo();
create trigger venda_snapshot before insert on venda for each row execute function tg_venda_snapshot();

create function tg_venda_estoque() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.baixa_estoque then
    insert into impressao3d.movimento_estoque (loja_id, projeto_id, data, qtd, origem, venda_id)
    values (new.loja_id, new.projeto_id, new.data, -new.qtd, 'venda', new.id);
  end if;
  return new;
end $$;
create trigger venda_estoque after insert on venda for each row execute function tg_venda_estoque();

-- Editar qtd/projeto de uma venda refaz a baixa no extrato
create function tg_venda_estoque_upd() returns trigger language plpgsql set search_path = '' as $$
begin
  delete from impressao3d.movimento_estoque where venda_id = new.id;
  if new.baixa_estoque then
    insert into impressao3d.movimento_estoque (loja_id, projeto_id, data, qtd, origem, venda_id)
    values (new.loja_id, new.projeto_id, new.data, -new.qtd, 'venda', new.id);
  end if;
  return new;
end $$;
create trigger venda_estoque_upd after update of qtd, projeto_id, baixa_estoque, data on venda
  for each row execute function tg_venda_estoque_upd();

-- Orçamento aprovado vira venda (sob encomenda, sem baixa de estoque)
create function aprovar_orcamento(p_orcamento_id bigint, p_forma_pagamento_id bigint default null) returns bigint
language plpgsql security invoker set search_path = '' as $$
declare o impressao3d.orcamento; v_id bigint;
begin
  select * into o from impressao3d.orcamento where id = p_orcamento_id for update;
  if not found then raise exception 'Orçamento % não encontrado', p_orcamento_id; end if;
  if o.status = 'aprovado' then
    select id into v_id from impressao3d.venda where orcamento_id = o.id; return v_id;
  end if;
  insert into impressao3d.venda (loja_id, projeto_id, qtd, preco_unit, canal_id, forma_pagamento_id,
                                 orcamento_id, baixa_estoque, cliente)
  values (o.loja_id, o.projeto_id, o.qtd, o.preco_unit, o.canal_id, p_forma_pagamento_id, o.id, false, o.cliente_nome)
  returning id into v_id;
  update impressao3d.orcamento set status = 'aprovado' where id = o.id;
  return v_id;
end $$;

-- Duplicar projeto (variações: outra cor, outro tamanho)
create function duplicar_projeto(p_projeto_id bigint, p_nome text default null) returns bigint
language plpgsql security invoker set search_path = '' as $$
declare v_id bigint; r record; v_pl bigint;
begin
  insert into impressao3d.projeto (loja_id, nome, nome_original, link_makerworld, observacoes, unidades,
         energia_hora, maquina_hora, canal_id, taxa_perc, margem_desejada, preco_praticado, origem_id)
  select loja_id, coalesce(p_nome, nome || ' (cópia)'), nome_original, link_makerworld, observacoes, unidades,
         energia_hora, maquina_hora, canal_id, taxa_perc, margem_desejada, preco_praticado, 'dup:' || gen_random_uuid()
  from impressao3d.projeto where id = p_projeto_id returning id into v_id;
  update impressao3d.projeto set origem_id = null where id = v_id;
  for r in select * from impressao3d.plate where projeto_id = p_projeto_id order by ordem loop
    insert into impressao3d.plate (loja_id, projeto_id, ordem, nome, minutos, repeticoes)
    values (r.loja_id, v_id, r.ordem, r.nome, r.minutos, r.repeticoes) returning id into v_pl;
    insert into impressao3d.plate_filamento (loja_id, plate_id, filamento_id, nome, material, preco_kg, gramas)
    select loja_id, v_pl, filamento_id, nome, material, preco_kg, gramas from impressao3d.plate_filamento where plate_id = r.id;
  end loop;
  insert into impressao3d.projeto_mao_obra (loja_id, projeto_id, nome, valor_hora, minutos)
  select loja_id, v_id, nome, valor_hora, minutos from impressao3d.projeto_mao_obra where projeto_id = p_projeto_id;
  insert into impressao3d.projeto_extra (loja_id, projeto_id, nome, valor_unit, qtd_por_unidade)
  select loja_id, v_id, nome, valor_unit, qtd_por_unidade from impressao3d.projeto_extra where projeto_id = p_projeto_id;
  return v_id;
end $$;

