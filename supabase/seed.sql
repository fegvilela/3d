-- Seed só para o Supabase local (supabase db reset).
-- Cria a conta de teste teste@magiaembits.local / senha123, a loja e os dados de exemplo.
-- No Supabase de produção não rode este arquivo: crie a conta pelo app e use o botão
-- "Carregar dados de exemplo" (ou select beads.carregar_exemplo();

insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                        confirmation_token, recovery_token, email_change_token_new, email_change)
values ('00000000-0000-0000-0000-000000000000', '11111111-1111-1111-1111-111111111111',
        'authenticated', 'authenticated', 'teste@magiaembits.local', crypt('senha123', gen_salt('bf')), now(),
        '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
values (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111',
        '{"sub":"11111111-1111-1111-1111-111111111111","email":"teste@magiaembits.local"}', 'email', now(), now(), now());

-- Executa como a conta de teste
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', false);
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
select core.criar_loja('Magia em Bits');
select beads.carregar_exemplo();
select impressao3d.carregar_exemplo();
