-- Event stats: how an event page did, for the event's team and admins.
-- Counts are anonymous (no visitor ids, no IPs): page visits and QR scans of
-- /e/<slug>, speaker card opens and badge scans from the event, Save contact
-- taps, and sign-ups that came through the event. Kept 13 months, like card
-- views (the nightly clean-up below).

create table if not exists public.event_activity (
  id bigint generated always as identity primary key,
  event_id uuid not null references public.partner_events (id) on delete cascade,
  kind text not null check (kind in ('page_view', 'page_scan', 'card_view', 'card_scan', 'card_save')),
  -- For card_* rows: whose card (a member's /p/<slug> or a speaker card's /s/<slug>).
  card_kind text check (card_kind in ('member', 'card')),
  card_slug text check (card_slug is null or char_length(card_slug) <= 60),
  created_at timestamptz not null default now(),
  check ((kind like 'card_%') = (card_slug is not null and card_kind is not null))
);
create index if not exists event_activity_event_idx on public.event_activity (event_id, created_at);
alter table public.event_activity enable row level security;
revoke all on public.event_activity from anon, authenticated;

-- Who signed up after visiting an event page or a speaker's card from it.
create table if not exists public.event_signups (
  user_id uuid primary key references auth.users (id) on delete cascade deferrable initially deferred,
  event_id uuid not null references public.partner_events (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists event_signups_event_idx on public.event_signups (event_id);
alter table public.event_signups enable row level security;
revoke all on public.event_signups from anon, authenticated;

-- Count one visit, scan or save. Anyone may call it (visitors aren't logged in);
-- unknown or hidden events, and cards that aren't this event's speakers, are ignored.
create or replace function public.record_event_activity(p_event_slug text, p_kind text, p_card text default null, p_card_kind text default null)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_event uuid;
  v_card text := lower(btrim(p_card));
begin
  if p_kind not in ('page_view', 'page_scan', 'card_view', 'card_scan', 'card_save') then
    return;
  end if;
  select e.id into v_event
  from public.partner_events e join public.partners p on p.id = e.partner_id
  where e.slug = lower(btrim(p_event_slug)) and e.active and p.active;
  if v_event is null then
    return;
  end if;

  if p_kind like 'card_%' then
    if p_card_kind = 'member' then
      if not exists (
        select 1 from public.event_speakers s join public.profiles pr on pr.id = s.profile_id
        where s.event_id = v_event and pr.slug = v_card and pr.status = 'published'
          and pr.user_id is distinct from auth.uid()
      ) then
        return;
      end if;
    elsif p_card_kind = 'card' then
      if not exists (select 1 from public.speaker_cards c where c.event_id = v_event and c.slug = v_card) then
        return;
      end if;
    else
      return;
    end if;
  else
    v_card := null;
  end if;

  -- A flood guard, like card views.
  if (select count(*) from public.event_activity a where a.event_id = v_event and a.created_at > now() - interval '10 seconds') >= 60 then
    return;
  end if;

  insert into public.event_activity (event_id, kind, card_kind, card_slug)
  values (v_event, p_kind, case when v_card is not null then p_card_kind end, v_card);
end;
$$;
revoke all on function public.record_event_activity(text, text, text, text) from public;
grant execute on function public.record_event_activity(text, text, text, text) to anon, authenticated;

-- At sign-up, the app passes the event the person last came from (via_event).
-- Never blocks a sign-up: an unknown event is simply not recorded.
create or replace function public.record_event_signup()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event uuid;
begin
  if new.raw_user_meta_data ? 'via_event' then
    select e.id into v_event from public.partner_events e
    where e.slug = lower(btrim(new.raw_user_meta_data ->> 'via_event'));
    if v_event is not null then
      insert into public.event_signups (user_id, event_id) values (new.id, v_event) on conflict (user_id) do nothing;
    end if;
    new.raw_user_meta_data := new.raw_user_meta_data - 'via_event';
  end if;
  return new;
end;
$$;
revoke all on function public.record_event_signup() from public, anon, authenticated;

-- Runs after the access-code check (triggers run in name order), so only real sign-ups count.
drop trigger if exists auth_users_z_event_signup on auth.users;
create trigger auth_users_z_event_signup
  before insert on auth.users
  for each row execute function public.record_event_signup();

-- The numbers for one event, for its team and admins.
create or replace function public.event_stats(p_event_slug text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_event uuid := public.manageable_event(p_event_slug);
  v_result jsonb;
begin
  if v_event is null then
    raise exception 'Not allowed' using errcode = '42501';
  end if;

  with activity as (
    select a.kind, a.card_kind, a.card_slug from public.event_activity a where a.event_id = v_event
  ),
  speakers as (
    select 'member'::text as kind, p.slug, p.full_name, p.avatar_url is not null as has_photo
    from public.event_speakers s join public.profiles p on p.id = s.profile_id
    where s.event_id = v_event and p.status = 'published'
    union all
    select 'card', c.slug, c.full_name, c.photo_url is not null
    from public.speaker_cards c where c.event_id = v_event
  ),
  per_card as (
    select sp.kind, sp.slug, sp.full_name,
      count(*) filter (where a.kind = 'card_view') as opens,
      count(*) filter (where a.kind = 'card_scan') as scans,
      count(*) filter (where a.kind = 'card_save') as saves
    from speakers sp
    left join activity a on a.card_kind = sp.kind and a.card_slug = sp.slug
    group by sp.kind, sp.slug, sp.full_name
  )
  select jsonb_build_object(
    'page_views', (select count(*) from activity where kind = 'page_view'),
    'page_scans', (select count(*) from activity where kind = 'page_scan'),
    'card_views', (select count(*) from activity where kind = 'card_view'),
    'card_scans', (select count(*) from activity where kind = 'card_scan'),
    'saves', (select count(*) from activity where kind = 'card_save'),
    'signups', (select count(*) from public.event_signups s where s.event_id = v_event),
    'signups_published', (
      select count(*) from public.event_signups s
      join public.profiles p on p.user_id = s.user_id and p.status = 'published'
      where s.event_id = v_event
    ),
    'speakers', (select count(*) from speakers),
    'speakers_with_photo', (select count(*) from speakers where has_photo),
    'member_speakers', (select count(*) from speakers where kind = 'member'),
    'conversations', (select count(*) from public.conversations c where c.event_id = v_event),
    'payments', (select count(*) from public.payments y where y.event_id = v_event and y.status = 'success'),
    'top', coalesce((
      select jsonb_agg(jsonb_build_object('name', t.full_name, 'kind', t.kind, 'opens', t.opens, 'scans', t.scans, 'saves', t.saves))
      from (
        select * from per_card where opens + scans + saves > 0
        order by opens + scans + saves desc, saves desc, full_name limit 5
      ) t
    ), '[]'::jsonb)
  ) into v_result;
  return v_result;
end;
$$;
revoke all on function public.event_stats(text) from public, anon;
grant execute on function public.event_stats(text) to authenticated;

-- Nightly clean-up: event counts go after 13 months too.
create or replace function public.purge_old_profile_events()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.profile_events where created_at < now() - interval '13 months';
  delete from public.event_activity where created_at < now() - interval '13 months';
$$;
revoke all on function public.purge_old_profile_events() from public, anon, authenticated;
