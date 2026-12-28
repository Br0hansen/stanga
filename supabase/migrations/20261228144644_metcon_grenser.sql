-- Nye grenser for «Lag en metcon»: 20 per person per dag. Brukerne i private.admins har ingen grense,
-- og metconene deres teller ikke i de 300 per måned som de andre deler.
create or replace function public.metcon_reserve(u uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  today timestamptz := date_trunc('day', now(), 'Europe/Oslo');
  month timestamptz := date_trunc('month', now(), 'Europe/Oslo');
  new_id uuid;
begin
  if not exists (select 1 from public.profiles where id = u) then return jsonb_build_object('stop', 'profile'); end if;
  if not exists (select 1 from private.admins where user_id = u) then
    perform pg_advisory_xact_lock(hashtext('metcon_reserve'));
    if (select count(*) from public.metcons m where m.created_at >= month
        and not exists (select 1 from private.admins a where a.user_id = m.owner)) >= 300 then return jsonb_build_object('stop', 'month'); end if;
    if (select count(*) from public.metcons where owner = u and created_at >= today and status <> 'failed') >= 20 then
      return jsonb_build_object('stop', 'day');
    end if;
  end if;
  insert into public.metcons (owner) values (u) returning id into new_id;
  return jsonb_build_object('id', new_id);
end;
$$;
