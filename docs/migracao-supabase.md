# Migracao Neon -> Supabase Postgres

Status: CODIGO ADAPTADO. Decisao do Caio em 28/12/2026: comecar do zero no
Supabase, sem migrar dado do Neon e sem usar a senha vazada.

## O que ja foi feito no codigo

- Driver trocado de @neondatabase/serverless para pg Pool, em lib/db.cjs.
  A interface sql`...` foi mantida, entao as queries da API nao mudaram.
- DATABASE_URL somente via variavel de ambiente. Na Vercel, usar a
  connection string do pooler do Supabase (porta 6543, transaction mode).
- ensureDb da API cria o schema completo e idempotente na primeira
  requisicao da instancia: projeto Supabase novo funciona do zero.
  Nada e apagado pelo ensureDb.
- db/supabase-rls.sql: RLS ligado sem policy publica e sem acesso
  anon/authenticated. Rodar uma vez no Supabase depois que as tabelas
  existirem. O backend conecta direto com usuario do banco, sem anon key.
- Removido NODE_TLS_REJECT_UNAUTHORIZED=0 da API e do backend.

## Ordem segura para subir

1. Rotacionar tudo que vazou: senha Neon (projeto TreinoDieta), token
   Vercel Blob, chave OpenAI, chave RapidAPI, JWT_SECRET novo.
2. Criar projeto Supabase novo para o Treino (nao misturar com o banco
   das financas sem confirmacao).
3. Configurar variaveis novas na Vercel: DATABASE_URL (pooler Supabase),
   BLOB_READ_WRITE_TOKEN, OPENAI_API_KEY, GEMINI_API_KEY, RAPID_API_KEY,
   JWT_SECRET, EMAIL_USER, EMAIL_PASS.
4. Deploy em preview, abrir o site uma vez para o ensureDb criar as
   tabelas, rodar db/supabase-rls.sql no SQL editor do Supabase.
5. Testar em preview: cadastro, login, treino, dieta, upload de foto,
   e-mail de verificacao.
6. So depois apontar producao. Neon antigo fica parado ate validar e
   pode ser apagado depois da rotacao, sem migrar dado.

## Tabelas

users, routines, workout_logs, food_logs, diet_plan, journeys,
journey_notes, daily_stats, user_profiles, progress_snapshots, feedbacks

## Bloqueios atuais

- Rotacao das credenciais vazadas e env nova na Vercel: so o Caio faz.
- Projeto Supabase do Treino criado e preview testado antes de producao.
