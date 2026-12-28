-- «Lag en metcon»: metcons laget av Edge-funksjonen «metcon». Hver forespørsel er én rad, så tabellen er også
-- telleren for grensene per dag og måned. En metcon blir synlig for alle først når den tas i bruk (shared).
-- Ingen får lese eller skrive tabellen direkte. Appen bruker funksjonene under, og de viser aldri hvem som laget den.
create table public.metcons (
  id uuid primary key default gen_random_uuid(),
  owner uuid references public.profiles(id) on delete set null,
  status text not null default 'pending' check (status in ('pending','done','failed')),
  shared boolean not null default false,
  name text check (char_length(name) between 1 and 60),
  format text check (format in ('For time','AMRAP','EMOM','Intervaller')),
  minutes int check (minutes between 1 and 30),
  body text check (char_length(body) between 1 and 1500),
  note text check (char_length(note) <= 500),
  tokens_in int,
  tokens_out int,
  created_at timestamptz not null default now(),
  check (status <> 'done' or (name is not null and format is not null and minutes is not null and body is not null)),
  check (not shared or status = 'done')
);
create index metcons_created on public.metcons (created_at);
create index metcons_owner on public.metcons (owner);
alter table public.metcons enable row level security;
revoke all on public.metcons from public, anon, authenticated;
grant select, insert, update on public.metcons to service_role;

-- De som kan slette alle metcons. Fylles ut for hånd, så ingen konto står i koden.
create table private.admins (user_id uuid primary key references public.profiles(id) on delete cascade);
revoke all on private.admins from public, anon, authenticated;

-- Holder av en plass før modellen kalles: 5 per person per dag og 300 til sammen per måned (norsk tid).
-- Låsen gjør at to samtidige forespørsler ikke begge får den siste plassen. Mislykkede forsøk teller bare i måneden.
create function public.metcon_reserve(u uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  today timestamptz := date_trunc('day', now(), 'Europe/Oslo');
  month timestamptz := date_trunc('month', now(), 'Europe/Oslo');
  new_id uuid;
begin
  if not exists (select 1 from public.profiles where id = u) then return jsonb_build_object('stop', 'profile'); end if;
  perform pg_advisory_xact_lock(hashtext('metcon_reserve'));
  if (select count(*) from public.metcons where created_at >= month) >= 300 then return jsonb_build_object('stop', 'month'); end if;
  if (select count(*) from public.metcons where owner = u and created_at >= today and status <> 'failed') >= 5 then
    return jsonb_build_object('stop', 'day');
  end if;
  insert into public.metcons (owner) values (u) returning id into new_id;
  return jsonb_build_object('id', new_id);
end;
$$;

create function public.metcons_shared() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'name', m.name, 'format', m.format, 'minutes', m.minutes,
      'body', m.body, 'note', m.note,
      'own', coalesce(m.owner = (select auth.uid()), false) or exists (select 1 from private.admins a where a.user_id = (select auth.uid())))
    order by m.created_at desc), '[]'::jsonb)
  from public.metcons m where m.shared;
$$;

create function public.metcon_share(mid uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.metcons set shared = true where id = mid and owner = (select auth.uid()) and status = 'done';
  if not found then raise exception 'Fant ikke metconen'; end if;
end;
$$;

-- Raden blir liggende uten å vises, ellers ville sletting gitt nye forsøk samme dag
create function public.metcon_delete(mid uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.metcons set shared = false where id = mid
    and (owner = (select auth.uid()) or exists (select 1 from private.admins a where a.user_id = (select auth.uid())));
  if not found then raise exception 'Fant ikke metconen'; end if;
end;
$$;

revoke all on function public.metcon_reserve(uuid), public.metcons_shared(), public.metcon_share(uuid), public.metcon_delete(uuid)
  from public, anon, authenticated;
grant execute on function public.metcon_reserve(uuid) to service_role;
grant execute on function public.metcons_shared() to anon, authenticated;
grant execute on function public.metcon_share(uuid), public.metcon_delete(uuid) to authenticated;
