-- Treino no Supabase: backend conecta direto, sem acesso publico via anon/authenticated.
-- Rodar depois do restore, antes de apontar producao.

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

alter table public.users enable row level security;
alter table public.routines enable row level security;
alter table public.workout_logs enable row level security;
alter table public.food_logs enable row level security;
alter table public.diet_plan enable row level security;
alter table public.journeys enable row level security;
alter table public.journey_notes enable row level security;
alter table public.daily_stats enable row level security;
alter table public.user_profiles enable row level security;
alter table public.progress_snapshots enable row level security;
alter table public.feedbacks enable row level security;

-- Sem policy publica de proposito: anon/authenticated nao leem nada.
-- Se alguma tabela nao existir no restore, remover a linha dela antes de rodar.
