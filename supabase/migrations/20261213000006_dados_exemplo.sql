-- Dados de exemplo: cores Hama Mini 2.6mm, acabamentos, Lacinho (280 beads) e Lacinho Shiny.
-- Valores de compra e preços são fictícios, só para testar.
-- Uso (logado, com loja criada): select beads.carregar_exemplo();

create function beads.carregar_exemplo() returns void
language plpgsql security invoker set search_path = beads, core, public as $$
begin
  if core.loja_atual() is null then
    raise exception 'Crie a loja antes de carregar o exemplo';
  end if;
  if exists (select 1 from modelo where nome = 'Lacinho' and loja_id = core.loja_atual()) then
    raise exception 'O exemplo já foi carregado';
  end if;

  insert into cor (nome, hex, marca, tamanho, estoque_minimo) values
    ('Preto',      '#1A1A1E', 'Hama', '2.6mm', 300),
    ('Branco',     '#F2F2F4', 'Hama', '2.6mm', 300),
    ('Rosa',       '#D884B8', 'Hama', '2.6mm', 300),
    ('Azul',       '#3F86C6', 'Hama', '2.6mm', 100),
    ('Azul claro', '#A9D8EA', 'Hama', '2.6mm', 100)
  on conflict (loja_id, marca, tamanho, nome) do nothing;

  insert into compra_bead (cor_id, data, qtd_beads, valor_pago, fornecedor, link_anuncio)
  select id, current_date - 30, 2000, 20.00, 'Loja exemplo', 'https://exemplo.com/anuncio-hama-mini'
  from cor where tamanho = '2.6mm' and nome in ('Preto','Branco','Rosa','Azul','Azul claro')
  union all
  select id, current_date - 5, 2000, 24.00, 'Outra loja', 'https://exemplo.com/outro-anuncio'
  from cor where tamanho = '2.6mm' and nome in ('Preto','Rosa');

  insert into acabamento (nome, custo_unitario, estoque_minimo) values
    ('Ímã de neodímio 10mm', 0.60, 20), ('Argola de chaveiro', 0.35, 20), ('Saquinho + tag', 0.50, 30)
  on conflict (loja_id, nome) do nothing;
  insert into movimento_acabamento (acabamento_id, qtd, valor_pago, origem)
  select id, 50, round(custo_unitario * 50, 2), 'compra' from acabamento
  where nome in ('Ímã de neodímio 10mm','Argola de chaveiro','Saquinho + tag');

  -- Lacinho: 280 beads, grade 22 x 18 (contagem da foto de referência)
  with m as (
    insert into modelo (nome, largura, altura, tipo_placa, complexidade, minutos_estimados_un, observacoes)
    values ('Lacinho', 22, 18, 'Quadrada Mini', 'media', 40, 'Contagem a partir da foto de referência')
    returning id
  )
  insert into modelo_cor (modelo_id, cor_id, qtd)
  select m.id, c.id, x.qtd
  from m, (values ('Preto',100),('Rosa',97),('Branco',67),('Azul',10),('Azul claro',6)) x(nome, qtd)
  join cor c on c.nome = x.nome and c.tamanho = '2.6mm';

  -- Lacinho Shiny: rosa e azul trocam de lugar
  with v as (
    insert into modelo_variacao (modelo_id, nome)
    select id, 'Shiny' from modelo where nome = 'Lacinho' returning id
  )
  insert into variacao_troca (variacao_id, cor_origem_id, cor_destino_id)
  select v.id, o.id, d.id
  from v, (values ('Rosa','Azul'), ('Azul','Rosa')) x(origem, destino)
  join cor o on o.nome = x.origem and o.tamanho = '2.6mm'
  join cor d on d.nome = x.destino and d.tamanho = '2.6mm';

  -- O mesmo desenho como ímã e como chaveiro
  insert into produto (variacao_id, tipo, preco_praticado, minutos_extra_un)
  select v.id, x.tipo::tipo_produto, x.preco, x.extra
  from modelo_variacao v join modelo m on m.id = v.modelo_id,
    (values ('Padrão','ima',25.00,2), ('Padrão','chaveiro',22.00,3), ('Shiny','ima',28.00,2)) x(variacao, tipo, preco, extra)
  where m.nome = 'Lacinho' and v.nome = x.variacao;

  insert into produto_acabamento (produto_id, acabamento_id, qtd)
  select p.id, a.id, 1
  from produto p
  join modelo_variacao v on v.id = p.variacao_id
  join modelo m on m.id = v.modelo_id and m.nome = 'Lacinho'
  join acabamento a on (p.tipo = 'ima'      and a.nome in ('Ímã de neodímio 10mm','Saquinho + tag'))
                    or (p.tipo = 'chaveiro' and a.nome in ('Argola de chaveiro','Saquinho + tag'));
end $$;

revoke execute on function beads.carregar_exemplo() from public, anon;
grant execute on function beads.carregar_exemplo() to authenticated;
