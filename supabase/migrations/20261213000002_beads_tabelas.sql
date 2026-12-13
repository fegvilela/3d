-- =====================================================================
-- BEADS
-- =====================================================================
set search_path = beads, core, public;

create type tamanho_bead     as enum ('2.6mm', '5mm');
create type tipo_produto     as enum ('chaveiro', 'ima', 'quadro', 'outro');
create type complexidade     as enum ('baixa', 'media', 'alta');
create type status_lote      as enum ('planejado', 'montando', 'passando_ferro', 'acabamento', 'pronto', 'cancelado');
create type etapa_lote       as enum ('separacao', 'montagem', 'ferro', 'acabamento');
create type status_encomenda as enum ('orcamento', 'confirmada', 'em_producao', 'pronta', 'entregue', 'cancelada');
create type origem_mov       as enum ('compra', 'lote', 'venda', 'ajuste');
create type canal_venda      as enum ('feira', 'encomenda', 'whatsapp', 'instagram', 'marketplace');

-- ---------- Configuração (1 linha por loja) ----------
create table configuracao (
  loja_id                bigint primary key references core.loja on delete cascade,
  valor_hora             numeric(10,2) not null default 2.00,
  perc_perda_padrao      numeric(5,4)  not null default 0.05,
  indireto_tipo          text          not null default 'percentual' check (indireto_tipo in ('fixo','percentual')),
  indireto_valor         numeric(10,4) not null default 0.05,   -- R$/un ou fração do custo direto
  taxa_venda_padrao      numeric(5,4)  not null default 0.04,   -- usada só no preço sugerido
  margem_padrao          numeric(5,4)  not null default 0.50,
  divisao_lucro_perc     numeric(5,4)  not null default 0.50,   -- parte do lucro de quem vende (acerto)
  beads_por_grama_5mm    numeric(8,2)  not null default 16,     -- calibrar: pesar 100 beads
  beads_por_grama_2_6mm  numeric(8,2)  not null default 120,    -- calibrar: pesar 100 beads
  atualizado_em          timestamptz   not null default now()
);

-- ---------- Cores e beads ----------
create table cor (
  id                bigint generated always as identity primary key,
  loja_id           bigint not null default core.loja_atual() references core.loja on delete cascade,
  nome              text not null,
  hex               char(7) not null check (hex ~ '^#[0-9A-Fa-f]{6}$'),
  marca             text not null default 'Hama',
  codigo_fabricante text,                           -- ex.: H01, H18
  tamanho           tamanho_bead not null default '2.6mm',
  beads_por_grama   numeric(8,2),                   -- null = usa o padrão do tamanho
  estoque_minimo    integer not null default 200,   -- abaixo disso, alerta de estoque baixo
  ativo             boolean not null default true,
  criado_em         timestamptz not null default now(),
  unique (loja_id, marca, tamanho, nome)
);

create table compra_bead (
  id            bigint generated always as identity primary key,
  loja_id       bigint not null default core.loja_atual() references core.loja on delete cascade,
  cor_id        bigint not null references cor on delete restrict,
  data          date not null default current_date,
  qtd_beads     integer not null check (qtd_beads > 0),  -- se informou gramas, o app converte
  peso_g        numeric(10,2),
  valor_pago    numeric(10,2) not null check (valor_pago >= 0),
  fornecedor    text,
  link_anuncio  text check (link_anuncio is null or link_anuncio ~* '^https?://'),
  observacoes   text
);
create index on compra_bead (cor_id, data desc);

-- Livro de entradas e saídas de beads. Saldo = soma de qtd.
create table movimento_bead (
  id          bigint generated always as identity primary key,
  loja_id     bigint not null default core.loja_atual() references core.loja on delete cascade,
  cor_id      bigint not null references cor on delete restrict,
  data        timestamptz not null default now(),
  qtd         integer not null,                  -- + entrada, − saída
  origem      origem_mov not null,
  compra_id   bigint references compra_bead on delete cascade,
  lote_id     bigint,                            -- FK depois de lote_producao
  criado_por  uuid default auth.uid(),
  obs         text
);
create index on movimento_bead (cor_id);

-- ---------- Acabamentos (argola, ímã, fio, embalagem) ----------
create table acabamento (
  id              bigint generated always as identity primary key,
  loja_id         bigint not null default core.loja_atual() references core.loja on delete cascade,
  nome            text not null,
  unidade         text not null default 'un',
  custo_unitario  numeric(10,4) not null default 0,
  estoque_minimo  integer not null default 10,    -- abaixo disso, alerta de estoque baixo
  link_anuncio    text check (link_anuncio is null or link_anuncio ~* '^https?://'),
  unique (loja_id, nome)
);

create table movimento_acabamento (
  id             bigint generated always as identity primary key,
  loja_id        bigint not null default core.loja_atual() references core.loja on delete cascade,
  acabamento_id  bigint not null references acabamento on delete restrict,
  data           timestamptz not null default now(),
  qtd            integer not null,
  valor_pago     numeric(10,2),                   -- preenchido em compras
  link_anuncio   text,
  origem         origem_mov not null,
  lote_id        bigint,
  criado_por     uuid default auth.uid()
);
create index on movimento_acabamento (acabamento_id);

-- ---------- Modelos (o desenho) ----------
create table modelo (
  id                    bigint generated always as identity primary key,
  loja_id               bigint not null default core.loja_atual() references core.loja on delete cascade,
  nome                  text not null,
  foto_path             text,                     -- Storage: fotos/{loja_id}/modelo/{id}.jpg
  largura               smallint check (largura > 0),   -- em beads
  altura                smallint check (altura > 0),
  tipo_placa            text,
  complexidade          complexidade not null default 'media',
  minutos_estimados_un  numeric(8,2),             -- usado até existir um lote pronto
  observacoes           text,
  ativo                 boolean not null default true,
  criado_em             timestamptz not null default now()
);

create table modelo_cor (
  modelo_id  bigint not null references modelo on delete cascade,
  cor_id     bigint not null references cor on delete restrict,
  loja_id    bigint not null default core.loja_atual() references core.loja on delete cascade,
  qtd        integer not null check (qtd > 0),
  primary key (modelo_id, cor_id)
);

-- Variação de cores do desenho. "Padrão" criada por trigger.
create table modelo_variacao (
  id         bigint generated always as identity primary key,
  loja_id    bigint not null default core.loja_atual() references core.loja on delete cascade,
  modelo_id  bigint not null references modelo on delete cascade,
  nome       text not null default 'Padrão',
  foto_path  text,
  ativo      boolean not null default true,
  unique (modelo_id, nome)
);

create table variacao_troca (
  variacao_id     bigint not null references modelo_variacao on delete cascade,
  cor_origem_id   bigint not null references cor on delete restrict,
  cor_destino_id  bigint not null references cor on delete restrict,
  loja_id         bigint not null default core.loja_atual() references core.loja on delete cascade,
  primary key (variacao_id, cor_origem_id),
  check (cor_origem_id <> cor_destino_id)
);

-- ---------- Produto = variação + formato (ímã, chaveiro...) ----------
-- É o que tem estoque, preço e vai para a venda.
create table produto (
  id               bigint generated always as identity primary key,
  loja_id          bigint not null default core.loja_atual() references core.loja on delete cascade,
  variacao_id      bigint not null references modelo_variacao on delete cascade,
  tipo             tipo_produto not null,
  foto_path        text,
  preco_praticado  numeric(10,2),
  margem_desejada  numeric(5,4),                  -- null = configuracao.margem_padrao
  minutos_extra_un numeric(8,2) not null default 0, -- acabamento específico do formato
  ativo            boolean not null default true,
  unique (variacao_id, tipo)
);

create table produto_acabamento (
  produto_id     bigint not null references produto on delete cascade,
  acabamento_id  bigint not null references acabamento on delete restrict,
  loja_id        bigint not null default core.loja_atual() references core.loja on delete cascade,
  qtd            numeric(8,2) not null check (qtd > 0),   -- por unidade
  primary key (produto_id, acabamento_id)
);

-- ---------- Produção ----------
create table encomenda (
  id            bigint generated always as identity primary key,
  loja_id       bigint not null default core.loja_atual() references core.loja on delete cascade,
  cliente_nome  text not null,
  contato       text,                             -- WhatsApp ou @instagram
  data_pedido   date not null default current_date,
  prazo         date,
  valor_total   numeric(10,2) not null default 0,
  sinal_pago    numeric(10,2) not null default 0,
  status        status_encomenda not null default 'orcamento',
  observacoes   text
);

create table encomenda_item (
  id           bigint generated always as identity primary key,
  loja_id      bigint not null default core.loja_atual() references core.loja on delete cascade,
  encomenda_id bigint not null references encomenda on delete cascade,
  produto_id   bigint references produto on delete restrict,  -- null = item personalizado
  descricao    text,
  qtd          integer not null check (qtd > 0),
  preco_unit   numeric(10,2) not null
);

create table lote_producao (
  id            bigint generated always as identity primary key,
  loja_id       bigint not null default core.loja_atual() references core.loja on delete cascade,
  produto_id    bigint not null references produto on delete restrict,
  encomenda_id  bigint references encomenda on delete set null,
  qtd           integer not null check (qtd > 0),
  data          date not null default current_date,
  status        status_lote not null default 'planejado',
  perc_perda    numeric(5,4),                     -- null = padrão
  concluido_em  timestamptz,
  observacoes   text
);
create index on lote_producao (produto_id);
create index on lote_producao (status);

create table lote_tempo (
  id               bigint generated always as identity primary key,
  loja_id          bigint not null default core.loja_atual() references core.loja on delete cascade,
  lote_id          bigint not null references lote_producao on delete cascade,
  etapa            etapa_lote not null,
  inicio           timestamptz,                   -- cronômetro: fim null = rodando
  fim              timestamptz,
  minutos_manual   numeric(8,2),
  minutos          numeric(8,2) generated always as (
                     coalesce(minutos_manual, extract(epoch from (fim - inicio)) / 60)
                   ) stored,
  criado_por       uuid default auth.uid(),
  check (minutos_manual is not null or inicio is not null)
);
create index on lote_tempo (lote_id);
create unique index lote_tempo_um_rodando on lote_tempo (criado_por)
  where inicio is not null and fim is null and minutos_manual is null;

alter table movimento_bead       add foreign key (lote_id) references lote_producao on delete cascade;
alter table movimento_acabamento add foreign key (lote_id) references lote_producao on delete cascade;

-- ---------- Vendas ----------
create table evento_item (
  evento_id    bigint not null references core.evento on delete cascade,
  produto_id   bigint not null references produto on delete restrict,
  loja_id      bigint not null default core.loja_atual() references core.loja on delete cascade,
  qtd_levada   integer not null check (qtd_levada >= 0),
  primary key (evento_id, produto_id)
);

create table venda (
  id                  bigint generated always as identity primary key,
  loja_id             bigint not null default core.loja_atual() references core.loja on delete cascade,
  data                timestamptz not null default now(),
  produto_id          bigint not null references produto on delete restrict,
  qtd                 integer not null check (qtd > 0),
  preco_unit          numeric(10,2) not null,
  forma_pagamento_id  bigint references core.forma_pagamento on delete set null,
  canal               canal_venda not null default 'feira',
  evento_id           bigint references core.evento on delete set null,
  encomenda_id        bigint references encomenda on delete set null,
  acerto_id           bigint references core.acerto on delete set null,  -- null = ainda não acertada
  vendido_por         uuid default auth.uid(),
  -- snapshots preenchidos por trigger
  taxa_valor          numeric(10,2) not null default 0,
  custo_unit          numeric(10,4) not null default 0
);
create index on venda (data);
create index on venda (produto_id);
create index on venda (evento_id);
create index on venda (acerto_id);

create table movimento_produto (
  id           bigint generated always as identity primary key,
  loja_id      bigint not null default core.loja_atual() references core.loja on delete cascade,
  produto_id   bigint not null references produto on delete restrict,
  data         timestamptz not null default now(),
  qtd          integer not null,
  origem       origem_mov not null,
  lote_id      bigint references lote_producao on delete cascade,
  venda_id     bigint references venda on delete cascade,
  criado_por   uuid default auth.uid()
);
create index on movimento_produto (produto_id);

-- Índice de loja_id em toda tabela (o RLS filtra por ele)
do $$ declare t text; begin
  foreach t in array array['cor','compra_bead','movimento_bead','acabamento','movimento_acabamento',
    'modelo','modelo_cor','modelo_variacao','variacao_troca','produto','produto_acabamento',
    'encomenda','encomenda_item','lote_producao','lote_tempo','evento_item','venda','movimento_produto']
  loop execute format('create index on beads.%I (loja_id)', t); end loop;
end $$;
create index on core.forma_pagamento (loja_id);
create index on core.acerto (loja_id);
