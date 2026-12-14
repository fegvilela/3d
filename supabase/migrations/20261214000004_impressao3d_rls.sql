-- Impressão 3D · migration 4: RLS por loja e permissões
set search_path = impressao3d, core, public;

-- =====================================================================
-- RLS por loja (mesma policy dos beads)
-- =====================================================================
do $$ declare t text; begin
  foreach t in array array['configuracao','canal','filamento','projeto','plate','plate_filamento',
    'projeto_mao_obra','projeto_extra','orcamento','venda','movimento_estoque']
  loop
    execute format('alter table impressao3d.%I enable row level security', t);
    execute format('create policy da_loja on impressao3d.%I for all to authenticated
                    using (loja_id in (select core.minhas_lojas()))
                    with check (loja_id in (select core.minhas_lojas()))', t);
  end loop;
end $$;

revoke execute on all functions in schema impressao3d from public, anon;
grant usage on schema impressao3d to authenticated;
grant all on all tables in schema impressao3d to authenticated;
grant all on all sequences in schema impressao3d to authenticated;
grant execute on all functions in schema impressao3d to authenticated;
