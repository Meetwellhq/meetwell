-- Speaker cards hold only what speakers already share publicly (2 Dec 2026).
--
-- 1. New uploads never store phone or WhatsApp numbers, whatever the sheet
--    sends. Numbers already saved on older cards are left as they are
--    (Rasheed's choice), still shown only where "show phone" was set.
-- 2. The speaker's email is never public: public_speaker_card returns it as
--    null (same columns, so the app keeps working). It's still kept to tell
--    the speaker about their card and to let them claim or remove it.
-- 3. When a speaker claims their card, their email goes onto their new
--    member card as a private contact, not a public one.

create or replace function public.add_speaker_cards(p_event_slug text, p_cards jsonb, p_consent boolean)
returns table (full_name text, email text, slug text, outcome text)
language plpgsql
volatile
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_event uuid := public.manageable_event(p_event_slug);
  v_ends date;
  v_card jsonb;
  v_name text;
  v_email text;
  v_profile uuid;
  v_profile_slug text;
  v_slug text;
  v_code text;
  v_count integer;
begin
  if v_event is null then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  if p_consent is not true then
    raise exception 'Confirm the speakers agreed to their details being shown' using errcode = '22023';
  end if;
  if jsonb_typeof(p_cards) is distinct from 'array' or jsonb_array_length(p_cards) not between 1 and 300 then
    raise exception 'Send between 1 and 300 speakers at a time' using errcode = '22023';
  end if;
  select count(*) into v_count from public.speaker_cards where event_id = v_event;
  if v_count + jsonb_array_length(p_cards) > 1000 then
    raise exception 'An event can have up to 1,000 speaker cards' using errcode = '22023';
  end if;
  select coalesce(ends_on, starts_on) into v_ends from public.partner_events where id = v_event;

  for v_card in select * from jsonb_array_elements(p_cards) loop
    v_name := nullif(left(btrim(regexp_replace(coalesce(v_card ->> 'name', ''), '\s+', ' ', 'g')), 80), '');
    v_email := nullif(lower(btrim(coalesce(v_card ->> 'email', ''))), '');
    v_slug := null;
    v_profile := null;
    if v_name is null then
      return query select v_name, v_email, null::text, 'bad'::text;
      continue;
    end if;

    if v_email is not null then
      if exists (select 1 from public.speaker_cards c where c.event_id = v_event and c.email = v_email) then
        return query select v_name, v_email, null::text, 'duplicate'::text;
        continue;
      end if;
      -- Already a member with a card: make them a speaker, nothing more.
      select p.id, p.slug into v_profile, v_profile_slug
      from auth.users u join public.profiles p on p.user_id = u.id
      where lower(u.email) = v_email limit 1;
      if v_profile is not null then
        insert into public.event_speakers (event_id, profile_id, sort)
        values (v_event, v_profile, (select coalesce(max(sort), 0) + 1 from public.event_speakers where event_id = v_event))
        on conflict do nothing;
        return query select v_name, v_email, v_profile_slug, 'member_added'::text;
        continue;
      end if;
    end if;

    begin
      v_slug := public.speaker_card_slug(v_name);
      v_code := null;
      if v_email is not null then
        -- Their claim code, through a speaker invite (no invite email: this card's email says it).
        v_code := 'SPK-' || upper(substr(md5(gen_random_uuid()::text), 1, 10));
        insert into public.access_codes (code, max_uses, note, expires_at)
        values (v_code, 1, left('Speaker card: ' || v_email, 200),
                greatest(now(), (v_ends + 1)::timestamp at time zone 'Africa/Lagos') + interval '90 days');
        insert into public.event_speaker_invites (event_id, email, full_name, code, invited_by, emailed_at, reminded_at)
        values (v_event, v_email, v_name, v_code, auth.uid(), now(), now())
        on conflict (event_id, email) do update set code = excluded.code, emailed_at = now(), reminded_at = now();
      end if;
      -- No phone, WhatsApp or "show phone": never taken from an upload.
      insert into public.speaker_cards (
        event_id, slug, full_name, title, organization, bio, photo_url, email,
        linkedin, x, instagram, facebook, tiktok, website, sort, code, consent_by
      ) values (
        v_event, v_slug, v_name,
        nullif(left(btrim(coalesce(v_card ->> 'title', '')), 100), ''),
        nullif(left(btrim(coalesce(v_card ->> 'organization', '')), 100), ''),
        nullif(left(btrim(coalesce(v_card ->> 'bio', '')), 500), ''),
        nullif(btrim(coalesce(v_card ->> 'photo', '')), ''),
        v_email,
        nullif(btrim(coalesce(v_card ->> 'linkedin', '')), ''),
        nullif(btrim(coalesce(v_card ->> 'x', '')), ''),
        nullif(btrim(coalesce(v_card ->> 'instagram', '')), ''),
        nullif(btrim(coalesce(v_card ->> 'facebook', '')), ''),
        nullif(btrim(coalesce(v_card ->> 'tiktok', '')), ''),
        nullif(btrim(coalesce(v_card ->> 'website', '')), ''),
        (select coalesce(max(sort), 0) + 1 from public.speaker_cards where event_id = v_event),
        v_code, auth.uid()
      );
      return query select v_name, v_email, v_slug, 'created'::text;
    exception when check_violation or invalid_text_representation then
      return query select v_name, v_email, null::text, 'bad'::text;
    end;
  end loop;
end;
$$;
revoke all on function public.add_speaker_cards(text, jsonb, boolean) from public, anon;
grant execute on function public.add_speaker_cards(text, jsonb, boolean) to authenticated;

-- Public: one speaker card. Email is always null now.
create or replace function public.public_speaker_card(p_slug text)
returns table (
  slug text, full_name text, title text, organization text, bio text, photo_url text,
  email text, phone text, whatsapp text, linkedin text, x text, instagram text, facebook text, tiktok text, website text,
  created_at timestamptz, event_slug text, event_name text, partner_name text
)
language sql
stable
security definer
set search_path = ''
as $$
  select c.slug, c.full_name, c.title, c.organization, c.bio, c.photo_url, null::text,
    case when c.show_phone then c.phone end, case when c.show_phone then c.whatsapp end,
    c.linkedin, c.x, c.instagram, c.facebook, c.tiktok, c.website,
    c.created_at, e.slug, e.name, pa.name
  from public.speaker_cards c
  join public.partner_events e on e.id = c.event_id and e.active
  join public.partners pa on pa.id = e.partner_id and pa.active
  where c.slug = lower(p_slug);
$$;
revoke all on function public.public_speaker_card(text) from public;
grant execute on function public.public_speaker_card(text) to anon, authenticated;

-- Claiming: as before, except the email goes in as a private contact.
create or replace function public.join_speaker_invites()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invite record;
  v_card public.speaker_cards;
begin
  for v_invite in
    update public.event_speaker_invites
       set joined_at = now()
     where user_id = new.user_id and joined_at is null
    returning event_id, email
  loop
    insert into public.event_speakers (event_id, profile_id, sort)
    values (v_invite.event_id, new.id, (select coalesce(max(sort), 0) + 1 from public.event_speakers where event_id = v_invite.event_id))
    on conflict do nothing;
    insert into public.event_speaker_emails (event_id, profile_id) values (v_invite.event_id, new.id) on conflict do nothing;

    select * into v_card from public.speaker_cards c where c.event_id = v_invite.event_id and c.email = v_invite.email;
    if v_card.id is not null then
      update public.profiles p
         set professional_title = coalesce(nullif(p.professional_title, ''), v_card.title),
             organization = coalesce(nullif(p.organization, ''), v_card.organization),
             bio = coalesce(nullif(p.bio, ''), v_card.bio),
             avatar_url = coalesce(p.avatar_url, v_card.photo_url),
             website_url = coalesce(p.website_url, v_card.website)
       where p.id = new.id;
      insert into public.contact_methods (profile_id, type, value, is_public, sort_order)
      select new.id, t.type::public.contact_type, t.value, t.public, t.ord
      from (values ('email', v_card.email, false, 0), ('phone', v_card.phone, v_card.show_phone, 1), ('whatsapp', v_card.whatsapp, v_card.show_phone, 2))
        as t(type, value, public, ord)
      where t.value is not null
        and not exists (select 1 from public.contact_methods m where m.profile_id = new.id and m.type = t.type::public.contact_type);
      insert into public.social_links (profile_id, platform, url, sort_order)
      select new.id, s.platform, s.url, s.ord
      from (values ('linkedin', v_card.linkedin, 0), ('x', v_card.x, 1), ('instagram', v_card.instagram, 2),
                   ('facebook', v_card.facebook, 3), ('tiktok', v_card.tiktok, 4)) as s(platform, url, ord)
      where s.url is not null
        and not exists (select 1 from public.social_links l where l.profile_id = new.id and l.platform = s.platform);
      delete from public.speaker_cards where id = v_card.id;
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function public.join_speaker_invites() from public, anon, authenticated;
