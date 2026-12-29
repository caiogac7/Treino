# Migracao Neon -> Supabase Postgres

Status: PREPARACAO. Nao mergear troca de banco antes de backup e restore provados.

## Ordem segura

1. Rotacionar tudo que vazou: senha Neon (projeto TreinoDieta), token Vercel Blob, chave OpenAI, chave RapidAPI, JWT_SECRET novo.
2. Configurar variaveis novas na Vercel: DATABASE_URL, BLOB_READ_WRITE_TOKEN, OPENAI_API_KEY, GEMINI_API_KEY, RAPID_API_KEY, JWT_SECRET, EMAIL_USER, EMAIL_PASS.
3. Backup do Neon com pg_dump usando a connection string NOVA, guardado fora do repo.
4. Criar projeto Supabase e restaurar com psql/pg_restore usando a connection string do pooler (porta 6543, transaction mode) para a API serverless.
5. Rodar db/supabase-rls.sql no Supabase: RLS ligado sem policy publica e sem acesso anon/authenticated. O backend conecta direto com usuario do banco, nao usa anon key.
6. Adaptar codigo: trocar @neondatabase/serverless por pg Pool, DATABASE_URL via process.env, revisar DDL que roda na inicializacao da API para nao recriar/alterar tabela em producao sem controle.
7. Testar em preview da Vercel: login, treino, dieta, upload de foto, e-mail.
8. So depois apontar producao para o Supabase. Manter Neon parado como rollback ate validar.

## Comandos de backup/restore (rodar local, nunca commitar dump nem senha)

```bash
pg_dump "$NEON_DATABASE_URL" --no-owner --no-privileges -Fc -f treino-neon.dump
pg_restore --dbname "$SUPABASE_DATABASE_URL" --no-owner --no-privileges treino-neon.dump
```

## Tabelas conhecidas

users, routines, workout_logs, food_logs, diet_plan, journeys, journey_notes, daily_stats, user_profiles, progress_snapshots, feedbacks

## Bloqueios atuais

- Credenciais novas rotacionadas por Caio e env configurada na Vercel.
- Backup do Neon provado e restore de teste no Supabase.
- Confirmacao explicita de Caio para processar/executar o codigo do repo na adaptacao do driver.
