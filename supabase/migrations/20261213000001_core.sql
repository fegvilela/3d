-- Magia em Bits · migration 1: schema core (compartilhado entre os apps de beads e 3D)
-- Schema "core": loja e o que pode ser compartilhado com o app 3D (membros, formas de pagamento, feiras, acertos)
-- Schema "beads": produção de pixel art
-- RLS por loja: quem é membro da loja vê e edita tudo da loja.

create schema if not exists core;
create schema if not exists beads;

-- =====================================================================
-- CORE
-- =====================================================================
create table core.loja (
  id         bigint generated always as identity primary key,
  nome       text not null,
  criado_em  timestamptz not null default now()
);

create table core.loja_membro (
  loja_id  bigint not null references core.loja on delete cascade,
  user_id  uuid   not null references auth.users on delete cascade,
  papel    text   not null default 'membro' check (papel in ('dono','membro')),
  primary key (loja_id, user_id)
);
create index on core.loja_membro (user_id);

-- Lojas do usuário logado (security definer evita recursão de RLS em loja_membro)
create function core.minhas_lojas() returns setof bigint
language sql stable security definer set search_path = '' as $$
  select loja_id from core.loja_membro where user_id = (select auth.uid())
$$;

-- Loja padrão para os defaults de loja_id (a primeira do usuário)
create function core.loja_atual() returns bigint
language sql stable security definer set search_path = '' as $$
  select min(loja_id) from core.loja_membro where user_id = (select auth.uid())
$$;

create table core.forma_pagamento (
  id         bigint generated always as identity primary key,
  loja_id    bigint not null default core.loja_atual() references core.loja on delete cascade,
  nome       text not null,                     -- Pix, Dinheiro, Débito, Crédito
  taxa_perc  numeric(5,4)  not null default 0,
  taxa_fixa  numeric(10,2) not null default 0,
  ativo      boolean not null default true,
  unique (loja_id, nome)
);

-- Feira/evento: compartilhável entre beads e 3D
create table core.evento (
  id            bigint generated always as identity primary key,
  loja_id       bigint not null default core.loja_atual() references core.loja on delete cascade,
  nome          text not null,
  data          date not null,
  local         text,
  taxa_fixa     numeric(10,2) not null default 0,
  taxa_perc     numeric(5,4)  not null default 0,   -- feiras que cobram % do faturamento
  outros_custos numeric(10,2) not null default 0,   -- transporte, alimentação
  encerrado     boolean not null default false,
  observacoes   text
);
create index on core.evento (loja_id, data);

-- Acerto da divisão de lucro (mesma regra do app 3D)
create table core.acerto (
  id          bigint generated always as identity primary key,
  loja_id     bigint not null default core.loja_atual() references core.loja on delete cascade,
  data        date not null default current_date,
  observacoes text
);
