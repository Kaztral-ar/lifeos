-- LIFE OS account ownership and row-level security
alter table public.money_transactions add column if not exists user_id uuid references auth.users(id) default auth.uid();
alter table public.study_topic_checklist add column if not exists user_id uuid references auth.users(id) default auth.uid();
alter table public.monthly_reports add column if not exists user_id uuid references auth.users(id) default auth.uid();

create or replace function public.claim_legacy_lifeos_data()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare t text;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  foreach t in array array['tasks','habits','habit_checkins','sleep_logs','study_logs','workout_logs','goals','daily_logs','money_transactions','monthly_reports','study_topic_checklist'] loop
    execute format('update public.%I set user_id = $1 where user_id is null', t) using auth.uid();
  end loop;
end;
$$;
revoke all on function public.claim_legacy_lifeos_data() from public, anon;
grant execute on function public.claim_legacy_lifeos_data() to authenticated;

do $$
declare t text;
begin
  foreach t in array array['tasks','habits','habit_checkins','sleep_logs','study_logs','workout_logs','goals','daily_logs','money_transactions','monthly_reports','study_topic_checklist'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists public_access on public.%I', t);
    execute format('drop policy if exists "Public access to study topic checklist" on public.%I', t);
    execute format('drop policy if exists monthly_reports_public_access on public.%I', t);
    execute format('drop policy if exists lifeos_owner_access on public.%I', t);
    execute format('create policy lifeos_owner_access on public.%I for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;
