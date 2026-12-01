-- Restrict one-time legacy data ownership transfer to the original Gokul account.
create or replace function public.claim_legacy_lifeos_data()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare t text;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1
    from auth.users
    where id = auth.uid()
      and email = 'gokul@lifeos.app'
  ) then
    raise exception 'Legacy LIFE OS data belongs to the gokul account';
  end if;

  foreach t in array array[
    'tasks','habits','habit_checkins','sleep_logs','study_logs',
    'workout_logs','goals','daily_logs','money_transactions',
    'monthly_reports','study_topic_checklist'
  ] loop
    execute format(
      'update public.%I set user_id = $1 where user_id is null',
      t
    ) using auth.uid();
  end loop;
end;
$$;

revoke all on function public.claim_legacy_lifeos_data() from public, anon;
grant execute on function public.claim_legacy_lifeos_data() to authenticated;
