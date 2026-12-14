-- Impressão 3D · dados de exemplo: 2 projetos reais da planilha, 1 filamento, 1 orçamento e 1 entrada no estoque.
-- Uso (logado, com loja criada): select impressao3d.carregar_exemplo();

create function impressao3d.carregar_exemplo() returns void
language plpgsql security invoker set search_path = impressao3d, core, public as $$
declare v_loja bigint := core.loja_atual(); v_feira bigint; v_whats bigint; v_p1 bigint; v_p2 bigint; v_pl bigint; v_fil bigint;
begin
  if v_loja is null then raise exception 'Crie a loja antes de carregar o exemplo'; end if;
  if exists (select 1 from projeto where loja_id = v_loja and nome = 'Caixinha TCG - Mew') then
    raise exception 'O exemplo do 3D já foi carregado';
  end if;
  perform garantir_configuracao(v_loja);
  select id into v_feira from canal where loja_id = v_loja and tipo = 'feira' order by ordem limit 1;
  select id into v_whats from canal where loja_id = v_loja and tipo = 'whatsapp' order by ordem limit 1;

  insert into filamento (nome, material, marca, hex, preco_kg)
  values ('PLA Basic Preto', 'PLA', 'Bambu Lab', '#1A1A1A', 100)
  on conflict (loja_id, nome, material) do nothing;
  select id into v_fil from filamento where loja_id = v_loja and nome = 'PLA Basic Preto';

  -- 1) Caixinha TCG - Mew: 1 plate de 68 min, 4 cores, preço 20 (custo esperado 4,997)
  insert into projeto (nome, canal_id, preco_praticado, origem_id)
  values ('Caixinha TCG - Mew', v_feira, 20, 'exemplo:mew') returning id into v_p1;
  insert into plate (projeto_id, nome, minutos, repeticoes) values (v_p1, 'Plate 1', 68, 1) returning id into v_pl;
  insert into plate_filamento (plate_id, nome, preco_kg, gramas) values
    (v_pl, 'olho claro', 100, 0.26), (v_pl, 'branco', 100, 0.45), (v_pl, 'corpo', 100, 18.7), (v_pl, 'olho escuro', 100, 0.46);
  insert into projeto_mao_obra (projeto_id, nome, valor_hora, minutos) values
    (v_p1, 'Modelagem', 10, 10), (v_p1, 'Mão de obra', 10, 5);

  -- 2) Apoio de controle - Silksong: 108 min, 3 cores (preto do catálogo), preço 30
  insert into projeto (nome, canal_id, preco_praticado, origem_id)
  values ('Apoio de controle - Silksong', v_feira, 30, 'exemplo:silksong') returning id into v_p2;
  insert into plate (projeto_id, nome, minutos, repeticoes) values (v_p2, 'Plate 1', 108, 1) returning id into v_pl;
  insert into plate_filamento (plate_id, filamento_id, nome, gramas) values (v_pl, v_fil, 'preto', 22.33);
  insert into plate_filamento (plate_id, nome, preco_kg, gramas) values
    (v_pl, 'vermelho', 100, 41.71), (v_pl, 'branco', 100, 35.28);
  insert into projeto_mao_obra (projeto_id, nome, valor_hora, minutos) values
    (v_p2, 'Modelagem', 10, 5), (v_p2, 'Mão de obra', 10, 5);
  insert into projeto_extra (projeto_id, nome, valor_unit, qtd_por_unidade) values (v_p2, 'Embalagem', 0.50, 1);

  -- 5 caixinhas enviadas para o estoque das feiras (custo congelado pelo trigger)
  insert into movimento_estoque (projeto_id, qtd, origem, obs) values (v_p1, 5, 'entrada', 'Exemplo');

  -- Orçamento de 3 apoios por WhatsApp
  insert into orcamento (projeto_id, canal_id, cliente_nome, contato, preco_unit, qtd, frete)
  values (v_p2, v_whats, 'Cliente exemplo', '(11) 90000-0000', 28, 3, 15);

  -- Os dois projetos de exemplo se comportam como projetos criados pelo app
  update projeto set origem_id = null where id in (v_p1, v_p2);
end $$;

revoke execute on function impressao3d.carregar_exemplo() from public, anon;
grant execute on function impressao3d.carregar_exemplo() to authenticated;
