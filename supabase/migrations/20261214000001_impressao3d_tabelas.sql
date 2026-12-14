-- Impressão 3D · migration 1: tipos, tabelas e índices (schema impressao3d sobre o core)
-- Mesmo padrão dos beads: loja_id com default core.loja_atual(), RLS por loja,
-- estoque como extrato, cálculos em views security_invoker, snapshot de custo e taxa na venda.

create schema if not exists impressao3d;
set search_path = impressao3d, core, public;

create type material_filamento as enum ('PLA', 'PETG', 'TPU', 'outro');
create type tipo_canal         as enum ('whatsapp', 'instagram', 'feira', 'marketplace', 'outro');
create type origem_mov         as enum ('entrada', 'venda', 'ajuste', 'importacao');
create type status_orcamento   as enum ('aberto', 'aprovado', 'recusado');

-- ---------- Configuração (1 linha por loja; valores da planilha) ----------
create table configuracao (
  loja_id                  bigint primary key references core.loja on delete cascade,
  energia_hora             numeric(10,4) not null default 0.10,   -- R$/h de impressão
  maquina_hora             numeric(10,4) not null default 0.35,   -- R$/h (desgaste/depreciação)
  filamento_kg             numeric(10,2) not null default 100,    -- R$/kg quando o filamento não tem preço
  mao_obra_hora            numeric(10,2) not null default 10,     -- modelagem e mão de obra
  margem_padrao            numeric(5,4)  not null default 0.60,   -- margem sobre o preço
  validade_orcamento_dias  smallint      not null default 5,       -- a divisão do lucro fica em core.loja
  atualizado_em            timestamptz   not null default now()
);

-- ---------- Canais de venda (taxa da plataforma em %) ----------
create table canal (
  id         bigint generated always as identity primary key,
  loja_id    bigint not null default core.loja_atual() references core.loja on delete cascade,
  nome       text not null,
  tipo       tipo_canal not null,
  taxa_perc  numeric(5,4)  not null default 0,
  taxa_fixa  numeric(10,2) not null default 0,     -- ex.: tarifa fixa por item da Shopee
  ordem      smallint not null default 0,
  ativo      boolean not null default true,
  unique (loja_id, nome)
);

-- ---------- Filamentos (o "Meus filamentos" de hoje; estoque fica no Bambuddy) ----------
create table filamento (
  id            bigint generated always as identity primary key,
  loja_id       bigint not null default core.loja_atual() references core.loja on delete cascade,
  nome          text not null,                       -- cor / linha, ex.: "PLA Basic Preto"
  material      material_filamento not null default 'PLA',
  marca         text,
  hex           char(7) check (hex is null or hex ~ '^#[0-9A-Fa-f]{6}$'),
  preco_kg      numeric(10,2) not null,
  link_anuncio  text check (link_anuncio is null or link_anuncio ~* '^https?://'),
  ativo         boolean not null default true,
  unique (loja_id, nome, material)
);

-- ---------- Projeto (= produto vendável) ----------
create table projeto (
  id                bigint generated always as identity primary key,
  loja_id           bigint not null default core.loja_atual() references core.loja on delete cascade,
  nome              text not null,
  nome_original     text,                            -- como aparece no MakerWorld
  link_makerworld   text check (link_makerworld is null or link_makerworld ~* '^https?://'),
  foto_path         text,                            -- Storage: fotos/{loja_id}/3d/{id}.jpg
  observacoes       text,
  unidades          integer not null default 1 check (unidades >= 1),  -- produtos completos de todos os plates
  energia_hora      numeric(10,4),                   -- null = configuracao
  maquina_hora      numeric(10,4),                   -- null = configuracao
  canal_id          bigint references canal on delete set null,  -- canal de referência do preço
  taxa_perc         numeric(5,4),                    -- null = taxa do canal
  margem_desejada   numeric(5,4),                    -- null = configuracao.margem_padrao
  preco_praticado   numeric(10,2),
  ativo             boolean not null default true,
  origem_id         text,                            -- id do Artifact (importação idempotente)
  criado_em         timestamptz not null default now(),
  atualizado_em     timestamptz not null default now(),
  unique (loja_id, origem_id)
);

create table plate (
  id          bigint generated always as identity primary key,
  loja_id     bigint not null default core.loja_atual() references core.loja on delete cascade,
  projeto_id  bigint not null references projeto on delete cascade,
  ordem       smallint not null default 1,
  nome        text not null default 'Plate 1',
  minutos     numeric(8,2) not null default 0 check (minutos >= 0),   -- tempo de 1 impressão do plate
  repeticoes  integer not null default 1 check (repeticoes >= 0)
);
create index on plate (projeto_id);

create table plate_filamento (
  id            bigint generated always as identity primary key,
  loja_id       bigint not null default core.loja_atual() references core.loja on delete cascade,
  plate_id      bigint not null references plate on delete cascade,
  filamento_id  bigint references filamento on delete set null,   -- null = texto livre (dados importados)
  nome          text,                                -- cor/uso no plate, ex.: "corpo", "olho escuro"
  material      material_filamento not null default 'PLA',
  preco_kg      numeric(10,2),                       -- null = filamento.preco_kg, senão configuracao.filamento_kg
  gramas        numeric(10,2) not null check (gramas >= 0)          -- por impressão do plate
);
create index on plate_filamento (plate_id);

create table projeto_mao_obra (
  id          bigint generated always as identity primary key,
  loja_id     bigint not null default core.loja_atual() references core.loja on delete cascade,
  projeto_id  bigint not null references projeto on delete cascade,
  nome        text not null,                         -- Modelagem, Mão de obra, Pintura
  valor_hora  numeric(10,2),                         -- null = configuracao.mao_obra_hora
  minutos     numeric(8,2) not null default 0        -- total do projeto (não multiplica por unidades)
);
create index on projeto_mao_obra (projeto_id);

create table projeto_extra (
  id               bigint generated always as identity primary key,
  loja_id          bigint not null default core.loja_atual() references core.loja on delete cascade,
  projeto_id       bigint not null references projeto on delete cascade,
  nome             text not null,                    -- Embalagem, Luzes, Argola
  valor_unit       numeric(10,4) not null default 0,
  qtd_por_unidade  numeric(8,2)  not null default 1  -- multiplicado pelas unidades do projeto
);
create index on projeto_extra (projeto_id);

-- ---------- Orçamentos (vários por projeto) ----------
create table orcamento (
  id                bigint generated always as identity primary key,
  loja_id           bigint not null default core.loja_atual() references core.loja on delete cascade,
  projeto_id        bigint not null references projeto on delete cascade,
  canal_id          bigint references canal on delete set null,
  cliente_nome      text not null,
  contato           text,                            -- WhatsApp ou @instagram (conforme o canal)
  data_solicitacao  date not null default current_date,
  validade_dias     smallint not null default 5 check (validade_dias >= 0),
  preco_unit        numeric(10,2) not null check (preco_unit >= 0),
  qtd               integer not null default 1 check (qtd > 0),
  frete             numeric(10,2) not null default 0,
  status            status_orcamento not null default 'aberto',
  observacoes       text,
  origem_id         text,
  criado_em         timestamptz not null default now(),
  unique (loja_id, origem_id)
);
create index on orcamento (projeto_id);

-- ---------- Vendas (compatível com core: evento, forma_pagamento, acerto) ----------
create table venda (
  id                  bigint generated always as identity primary key,
  loja_id             bigint not null default core.loja_atual() references core.loja on delete cascade,
  data                timestamptz not null default now(),
  projeto_id          bigint not null references projeto on delete restrict,
  qtd                 integer not null check (qtd > 0),
  preco_unit          numeric(10,2) not null,
  canal_id            bigint references canal on delete set null,
  forma_pagamento_id  bigint references core.forma_pagamento on delete set null,
  evento_id           bigint references core.evento on delete set null,     -- opcional: venda feita numa feira
  orcamento_id        bigint references orcamento on delete set null,
  acerto_id           bigint references core.acerto on delete set null,     -- null = ainda não acertada
  baixa_estoque       boolean not null default true,  -- false = feito sob encomenda, não sai do estoque
  cliente             text,
  vendido_por         uuid default auth.uid(),
  origem_id           text,
  -- snapshots (trigger no insert): taxa da venda; custo = custo médio das entradas no estoque
  -- (como no app atual) ou custo do projeto no dia, se for sob encomenda. A importação pode informar custo_unit.
  taxa_valor          numeric(10,2) not null default 0,
  custo_unit          numeric(10,4),
  unique (loja_id, origem_id)
);
create index on venda (data);
create index on venda (projeto_id);
create index on venda (evento_id);
create index on venda (acerto_id);

-- Extrato do estoque único (feiras). Saldo = sum(qtd).
create table movimento_estoque (
  id          bigint generated always as identity primary key,
  loja_id     bigint not null default core.loja_atual() references core.loja on delete cascade,
  projeto_id  bigint not null references projeto on delete restrict,
  data        timestamptz not null default now(),
  qtd         integer not null,                    -- + entrada, − saída
  origem      origem_mov not null,
  venda_id    bigint references venda on delete cascade,
  custo_unit  numeric(10,4),                   -- snapshot do custo do projeto nas entradas (trigger)
  criado_por  uuid default auth.uid(),
  obs         text
);
create index on movimento_estoque (projeto_id);

do $$ declare t text; begin
  foreach t in array array['canal','filamento','projeto','plate','plate_filamento','projeto_mao_obra',
    'projeto_extra','orcamento','venda','movimento_estoque']
  loop execute format('create index on impressao3d.%I (loja_id)', t); end loop;
end $$;

