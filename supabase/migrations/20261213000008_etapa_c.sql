-- Etapa (c): funções atômicas para salvar receita de cores, variações e acabamentos de produto.
-- Todas são security invoker: o RLS por loja continua valendo.

-- Substitui a receita de cores do modelo. p_itens = [{"cor_id": 1, "qtd": 100}, ...]
create function beads.salvar_receita(p_modelo_id bigint, p_itens jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if not exists (select 1 from beads.modelo where id = p_modelo_id) then
    raise exception 'Modelo % não encontrado', p_modelo_id;
  end if;
  delete from beads.modelo_cor where modelo_id = p_modelo_id;
  insert into beads.modelo_cor (modelo_id, cor_id, qtd)
  select p_modelo_id, (i->>'cor_id')::bigint, sum((i->>'qtd')::int)
  from jsonb_array_elements(p_itens) i
  group by 2;
end $$;

-- Cria ou atualiza uma variação e substitui as trocas. p_trocas = [{"origem": 1, "destino": 2}, ...]
create function beads.salvar_variacao(p_modelo_id bigint, p_variacao_id bigint, p_nome text, p_trocas jsonb)
returns bigint
language plpgsql security invoker set search_path = '' as $$
declare v_id bigint := p_variacao_id;
begin
  if v_id is null then
    insert into beads.modelo_variacao (modelo_id, nome) values (p_modelo_id, p_nome) returning id into v_id;
  else
    update beads.modelo_variacao set nome = p_nome where id = v_id and modelo_id = p_modelo_id;
    if not found then raise exception 'Variação % não encontrada', v_id; end if;
  end if;
  delete from beads.variacao_troca where variacao_id = v_id;
  insert into beads.variacao_troca (variacao_id, cor_origem_id, cor_destino_id)
  select v_id, (t->>'origem')::bigint, (t->>'destino')::bigint
  from jsonb_array_elements(p_trocas) t
  where (t->>'origem') <> (t->>'destino');
  return v_id;
end $$;

-- Substitui os acabamentos de um produto. p_itens = [{"acabamento_id": 1, "qtd": 1}, ...]
create function beads.salvar_acabamentos_produto(p_produto_id bigint, p_itens jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if not exists (select 1 from beads.produto where id = p_produto_id) then
    raise exception 'Produto % não encontrado', p_produto_id;
  end if;
  delete from beads.produto_acabamento where produto_id = p_produto_id;
  insert into beads.produto_acabamento (produto_id, acabamento_id, qtd)
  select p_produto_id, (i->>'acabamento_id')::bigint, sum((i->>'qtd')::numeric)
  from jsonb_array_elements(p_itens) i
  group by 2;
end $$;

-- Resumo do catálogo: total de beads do desenho e quantos produtos ativos ele tem
create view beads.v_modelo_resumo with (security_invoker) as
select m.id as modelo_id, m.loja_id, m.nome, m.foto_path, m.largura, m.altura, m.complexidade, m.ativo,
       coalesce((select sum(qtd) from beads.modelo_cor mc where mc.modelo_id = m.id), 0)::int as total_beads,
       (select count(*) from beads.modelo_variacao v where v.modelo_id = m.id)::int as variacoes,
       (select count(*) from beads.produto p join beads.modelo_variacao v on v.id = p.variacao_id
         where v.modelo_id = m.id and p.ativo)::int as produtos
from beads.modelo m;

grant select on beads.v_modelo_resumo to authenticated;
revoke execute on function beads.salvar_receita(bigint, jsonb), beads.salvar_variacao(bigint, bigint, text, jsonb),
  beads.salvar_acabamentos_produto(bigint, jsonb) from public, anon;
grant execute on function beads.salvar_receita(bigint, jsonb), beads.salvar_variacao(bigint, bigint, text, jsonb),
  beads.salvar_acabamentos_produto(bigint, jsonb) to authenticated;
