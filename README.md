# Magia em Bits · Beads

App para controlar a produção de pixel art com beads: cores e estoque, modelos, lotes de produção, precificação, feiras, vendas, encomendas e acertos. Next.js 16 (App Router) + TypeScript + Tailwind 4 + Supabase (Postgres, Auth, RLS, Storage), com deploy na Vercel.

## Etapas

| Etapa | Conteúdo | Status |
| --- | --- | --- |
| a | Banco (migrations), auth, loja e membros, layout com navegação | ✅ |
| b | Cores, compras de beads e acabamentos | ✅ |
| c | Modelos, variações e produtos | — |
| d | Produção (lotes, cronômetro) e precificação | — |
| e | Vendas, feiras, encomendas e acertos | — |
| f | Dashboard | — |

## Estrutura

```
supabase/
  config.jsonc                         # config do Supabase local (expõe os schemas core e beads)
  migrations/
    20261213000001_core.sql            # loja, membros, formas de pagamento, feiras, acertos
    20261213000002_beads_tabelas.sql   # tipos, tabelas e índices da produção de beads
    20261213000003_beads_views.sql     # views de estoque, custo, preço e resultados
    20261213000004_beads_funcoes.sql   # criar_loja, adicionar_membro, triggers, concluir_lote, fechar_acerto
    20261213000005_rls_storage.sql     # RLS por loja e bucket "fotos"
    20261213000006_dados_exemplo.sql   # função beads.carregar_exemplo()
    20261213000007_etapa_b.sql         # beads/grama na view de cores, custo médio dos acabamentos
  seed.sql                             # SÓ para o Supabase local: conta de teste + exemplo
src/
  proxy.ts                             # (antigo middleware) renova a sessão e protege as rotas
  app/(auth)/login/                    # entrar / criar conta
  app/auth/confirm/                    # link de confirmação de e-mail
  app/onboarding/                      # criar a loja (ou pedir para ser adicionada)
  app/(app)/                           # telas logadas (painel, configurações e as próximas etapas)
  components/ui/                       # botão, input, card etc. (estilo shadcn)
  lib/supabase/                        # clientes browser, server e proxy
  lib/dal.ts                           # sessão e loja (Data Access Layer)
  lib/schemas/                         # validações zod
  types/database.ts                    # tipos gerados do banco
```

## Modelo de dados em uma linha

`modelo` (desenho + receita de cores) → `modelo_variacao` (trocas de cor, ex.: Shiny) → `produto` (variação × formato: ímã, chaveiro…, com acabamentos, preço e estoque). Estoques são extratos (`movimento_bead`, `movimento_acabamento`, `movimento_produto`): o saldo é `sum(qtd)`. Todos os cálculos estão em views no schema `beads`, por exemplo:

```sql
select nome_produto, total_beads, custo_total, preco_sugerido, margem_real, lucro_por_hora
from beads.v_produto_preco;
```

## Variáveis de ambiente

Copie `.env.example` para `.env.local`:

| Variável | Onde encontrar |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → Data API → Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys → publishable key (`sb_publishable_...`). A anon key antiga também funciona |

Nenhuma chave secreta é usada pelo app: tudo passa pelo RLS.

## Rodar as migrations no Supabase (mesmo projeto do app 3D)

As tabelas ficam nos schemas `core` e `beads`, então não conflitam com o que já existe em `public`.

```bash
npm install
npx supabase login
npx supabase link --project-ref SEU_PROJECT_REF   # o ref está na URL do projeto
npx supabase db push                              # aplica supabase/migrations
```

Sem CLI: cole cada arquivo de `supabase/migrations` no SQL Editor, na ordem.

Depois, no painel do Supabase:

1. **Data API → Exposed schemas**: adicione `core` e `beads`.
2. **Authentication → URL Configuration**: Site URL = URL da Vercel; em Redirect URLs adicione `https://SEU-APP.vercel.app/auth/confirm` e `http://localhost:3000/auth/confirm`.
3. Não rode `supabase/seed.sql` em produção (ele cria uma conta de teste).

## Rodar localmente

```bash
cp .env.example .env.local   # preencha com as chaves do projeto
npm run dev                  # http://localhost:3000
```

Opcional, com Supabase local (precisa de Docker):

```bash
npx supabase start           # sobe o banco, aplica migrations e seed
# use API_URL e PUBLISHABLE_KEY que o comando imprimir no .env.local
npx supabase db reset        # recria do zero quando precisar
```

Conta de teste do seed local: `teste@magiaembits.local` / `senha123`.

Scripts úteis: `npm run lint`, `npm run typecheck`, `npm run build`, `npm run db:types` (regenera `src/types/database.ts` depois de mudar o banco; use `--project-id` para gerar do projeto remoto).

## Deploy na Vercel

1. Suba este repositório no GitHub.
2. Na Vercel: **Add New → Project**, importe o repositório (framework detectado: Next.js).
3. Em **Environment Variables**, cadastre `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
4. Deploy. Depois, atualize a Site URL e as Redirect URLs no Supabase com o domínio da Vercel.

## Como testar a etapa (a)

1. Rode as migrations e abra o app. Qualquer rota sem login leva para `/login`.
2. Crie a sua conta em **Criar conta** (confirme pelo e-mail, se a confirmação estiver ligada no Supabase).
3. Em `/onboarding`, crie a loja com **Carregar dados de exemplo** marcado.
4. O Painel deve mostrar 5 cores e 3 produtos: Lacinho (chaveiro), Lacinho (ímã) e Lacinho Shiny (ímã), todos com 280 beads.
5. A Dani cria a conta dela e cai na tela de onboarding. Em **Configurações → Membros**, adicione o e-mail dela. Ao recarregar, ela vê o mesmo Painel.
6. No SQL Editor, confira os números direto no banco:

```sql
select * from beads.v_produto_preco;
select c.nome, vc.qtd from beads.v_variacao_cor vc join beads.cor c on c.id = vc.cor_id
join beads.modelo_variacao v on v.id = vc.variacao_id where v.nome = 'Shiny';  -- azul 97, rosa 10
```

No SQL Editor você roda como `postgres` (sem RLS). Para simular uma usuária:
`set local role authenticated; set local request.jwt.claims = '{"sub":"<uuid>"}';` dentro de uma transação.

## Como testar a etapa (b)

Aplique a migration nova com `npx supabase db push` (ou cole `20261213000007_etapa_b.sql` no SQL Editor).

1. **Cores** (`/cores`): use os filtros por tamanho e "Estoque baixo". Cadastre uma cor nova, por exemplo Rosa claro `#F4C6D8` 2.6mm. Cadastrar a mesma cor de novo mostra um erro de duplicada.
2. **Compra em gramas** (`/cores/compras`): escolha a cor, informe 10 gramas e R$ 12,50. A prévia mostra 1.200 beads (120 beads/g) e R$ 10,42 por mil. Um link sem `https://` é recusado. Depois de salvar, a compra aparece no histórico com o link clicável e a etiqueta "última".
3. **Ajuste** (na página da cor): registre −50 com um motivo. O estoque cai para 1.150. Excluir a compra apaga também a entrada dela no estoque.
4. **Acabamentos** (`/acabamentos`): na Argola de chaveiro, registre 100 unidades por R$ 50. O custo unitário vira a média ponderada das compras: (50 × 0,35 + 50) / 150 = R$ 0,45. No Painel, o custo do Lacinho (chaveiro) sobe de R$ 5,70 para R$ 5,81.

Para conferir no SQL:

```sql
select nome, estoque_beads, estoque_g, beads_por_grama, custo_por_bead * 1000 as por_mil from beads.v_cor_estoque;
select * from beads.v_compra_bead_preco order by data desc;
select * from beads.v_compra_acabamento order by data desc;
```

Os números digitados aceitam o padrão brasileiro (`12,50`, `1.234,56`).
