-- =====================================================================
-- RLS por loja
-- =====================================================================
alter table core.loja enable row level security;
create policy membro_le on core.loja for select to authenticated
  using (id in (select core.minhas_lojas()));
create policy dono_edita on core.loja for update to authenticated
  using (exists (select 1 from core.loja_membro m where m.loja_id = id and m.user_id = (select auth.uid()) and m.papel = 'dono'));

alter table core.loja_membro enable row level security;
create policy membro_le on core.loja_membro for select to authenticated
  using (loja_id in (select core.minhas_lojas()));

do $$ declare t text; begin
  foreach t in array array['core.forma_pagamento','core.evento','core.acerto',
    'beads.configuracao','beads.cor','beads.compra_bead','beads.movimento_bead','beads.acabamento',
    'beads.movimento_acabamento','beads.modelo','beads.modelo_cor','beads.modelo_variacao','beads.variacao_troca',
    'beads.produto','beads.produto_acabamento','beads.encomenda','beads.encomenda_item','beads.lote_producao',
    'beads.lote_tempo','beads.evento_item','beads.venda','beads.movimento_produto']
  loop
    execute format('alter table %s enable row level security', t);
    execute format('create policy da_loja on %s for all to authenticated
                    using (loja_id in (select core.minhas_lojas()))
                    with check (loja_id in (select core.minhas_lojas()))', t);
  end loop;
end $$;

revoke execute on all functions in schema core, beads from public, anon;
grant usage on schema core, beads to authenticated;
grant all on all tables in schema core, beads to authenticated;
grant all on all sequences in schema core, beads to authenticated;
grant execute on all functions in schema core, beads to authenticated;

-- Storage: bucket privado "fotos", primeira pasta = loja_id
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', false) on conflict do nothing;
create policy "fotos da loja" on storage.objects for all to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] in (select core.minhas_lojas()::text))
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] in (select core.minhas_lojas()::text));
