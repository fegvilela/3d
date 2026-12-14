-- Teste da etapa (a) do 3D. Roda tudo dentro de uma transação e desfaz no fim (rollback).
-- Uso local: psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -f supabase/tests/impressao3d_etapa_a.sql
-- Pressupõe o seed local (conta teste@magiaembits.local com a loja e os exemplos).
\set ON_ERROR_STOP 1
begin;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);
set local role authenticated;
set local search_path = impressao3d, core, public;

\echo '1) Canais padrão e configuração (esperado: 6 canais; 0,10 · 0,35 · 100 · 10 · 60% · 5 dias · divisão 50%)'
select nome, tipo, taxa_perc from canal order by ordem;
select energia_hora, maquina_hora, filamento_kg, mao_obra_hora, margem_padrao, validade_orcamento_dias,
       (select divisao_lucro_perc from core.loja where id = c.loja_id) as divisao_lucro
from configuracao c;

\echo '2) Custo dos exemplos (esperado: Mew 4,997 · sugerido 12,49 · lucro 15,00 · margem 75,0% | Silksong 12,909 · 32,27)'
select nome, round(custo_unit, 3) custo_unit, preco_sugerido, round(lucro_unit, 2) lucro_unit,
       round(margem_real * 100, 1) margem_pct, round(minutos_impressao) min_impressao, round(gramas, 2) gramas
from v_projeto_custo order by projeto_id;

\echo '3) Preço sugerido por canal: Shopee com 20% de taxa (esperado Mew: 24,98)'
update canal set taxa_perc = 0.20 where nome = 'Shopee';
select canal, preco_sugerido from v_projeto_preco_canal where nome = 'Caixinha TCG - Mew' order by canal_id;

\echo '4) Estoque: 5 entradas com custo congelado; filamento sobe para R$ 200/kg (esperado: congelado 4,997, atual 6,984)'
update plate_filamento set preco_kg = 200
where plate_id in (select pl.id from plate pl join projeto p on p.id = pl.projeto_id where p.nome = 'Caixinha TCG - Mew');
select nome, saldo, round(custo_medio_estoque, 3) congelado, round(custo_atual_projeto, 3) atual from v_estoque where saldo <> 0;

\echo '5) Venda de 2 na feira, no crédito (esperado: taxa 2,00 · custo 4,997 · saldo 3)'
insert into core.evento (nome, data) values ('Feira teste', current_date);
insert into venda (projeto_id, qtd, preco_unit, canal_id, forma_pagamento_id, evento_id)
select p.id, 2, 20, (select id from canal where tipo = 'feira'), (select id from core.forma_pagamento where nome = 'Crédito'),
       (select id from core.evento where nome = 'Feira teste')
from projeto p where p.nome = 'Caixinha TCG - Mew';
select projeto, qtd, taxa_valor, round(custo_unit, 3) custo_unit, round(lucro, 2) lucro from v_venda_resultado;
select saldo from v_estoque where nome = 'Caixinha TCG - Mew';

\echo '6) Venda de beads na mesma feira e acerto combinado (esperado: 2 vendas, custo_beads e custo_3d preenchidos)'
insert into beads.venda (produto_id, qtd, preco_unit, evento_id)
select min(id), 1, 15, (select id from core.evento where nome = 'Feira teste') from beads.produto;
select app, item, qtd, receita, round(custo, 2) custo, round(lucro, 2) lucro from core.v_venda where acerto_id is null;
select vendas, receita, round(custo_beads, 2) custo_beads, round(custo_3d, 2) custo_3d, round(lucro, 2) lucro,
       lucro_quem_vende, total_quem_produz from core.v_acerto_aberto;
select nome, faturamento_beads, faturamento_3d, round(resultado, 2) resultado from core.v_evento_resultado;

\echo '7) Fechar pelo app de beads (função antiga) marca as vendas de 3D também (esperado: 0 em aberto)'
select beads.fechar_acerto('teste') is not null as fechou;
select count(*) as em_aberto from core.v_venda where acerto_id is null;
select vendas, receita, divisao_lucro_perc, lucro_quem_vende from core.v_acerto_resumo;
select core.desfazer_acerto((select max(id) from core.acerto));
select count(*) as em_aberto_depois_de_desfazer from core.v_venda where acerto_id is null;

\echo '8) Orçamento: total, validade e aprovação (esperado: total 99,00; aprovar vira venda sem baixa de estoque)'
select cliente_nome, total, valido_ate, vencido, status from v_orcamento;
select aprovar_orcamento((select id from orcamento limit 1)) is not null as virou_venda;
select projeto, qtd, baixa_estoque, cliente from v_venda_resultado where orcamento_id is not null;

\echo '9) Projeto novo nasce com 1 plate, Modelagem, Mão de obra e Embalagem; duplicar copia tudo (esperado: 1 · 2 · 1; cópia com o mesmo custo 12,909)'
insert into projeto (nome, unidades) values ('Chaveiro novo', 10);
select p.nome, (select count(*) from plate where projeto_id = p.id) plates,
       (select count(*) from projeto_mao_obra where projeto_id = p.id) mao_obra,
       (select count(*) from projeto_extra where projeto_id = p.id) extras
from projeto p where nome = 'Chaveiro novo';
select duplicar_projeto((select id from projeto where nome = 'Apoio de controle - Silksong'), 'Apoio Silksong azul') is not null as duplicou;
select nome, round(custo_unit, 3) custo_unit from v_projeto_custo where nome like 'Apoio%' order by projeto_id;

\echo '10) RLS: outra conta não vê nada (esperado: 0 · 0 · 0)'
select set_config('request.jwt.claims', '{"sub":"99999999-9999-9999-9999-999999999999","role":"authenticated"}', true);
select (select count(*) from projeto) projetos, (select count(*) from canal) canais, (select count(*) from core.v_venda) vendas;

rollback;
