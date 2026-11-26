begin;

create schema if not exists extensions;
create extension if not exists btree_gist with schema extensions;
set local search_path = public, extensions;

create table public.properties (
  slug text primary key check (slug ~ '^[a-z0-9-]{1,64}$'),
  name_fi text not null,
  name_en text not null,
  status text not null check (status in ('active', 'coming_soon')),
  capacity integer not null check (capacity between 1 and 100),
  price_unit text not null check (price_unit in ('day', 'night')),
  base_price_cents integer not null check (base_price_cents between 0 and 10000000),
  minimum_units integer not null check (minimum_units between 1 and 60),
  vat_rate numeric(5,2) not null check (vat_rate between 0 and 100),
  pickup_time time not null,
  return_time time not null
);

create table public.pricing_seasons (
  id uuid primary key default gen_random_uuid(),
  property_slug text not null references public.properties(slug),
  name_fi text not null,
  name_en text not null,
  starts_on date not null,
  ends_on date not null,
  price_cents integer not null check (price_cents between 0 and 10000000),
  minimum_units integer not null check (minimum_units between 1 and 60),
  check (ends_on > starts_on),
  exclude using gist (property_slug with =, daterange(starts_on, ends_on, '[)') with &&)
);

create table public.pricing_extras (
  property_slug text not null references public.properties(slug),
  code text not null check (code ~ '^[a-z0-9-]{1,48}$'),
  name_fi text not null,
  name_en text not null,
  price_cents integer not null check (price_cents between 0 and 10000000),
  charge_type text not null check (charge_type in ('per_booking', 'per_unit', 'per_person')),
  active boolean not null default true,
  primary key (property_slug, code)
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('admin', 'customer'))
);

-- Manual holds and requests share this constraint, including concurrent inserts.
create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  property_slug text not null references public.properties(slug),
  starts_on date not null,
  ends_on date not null,
  kind text not null check (kind in ('booking', 'manual')),
  status text not null,
  internal_notes text,
  created_at timestamptz not null default now(),
  check (ends_on > starts_on),
  check (
    (kind = 'booking' and status in ('pending', 'approved', 'rejected', 'cancelled')) or
    (kind = 'manual' and status in ('blocked', 'cancelled'))
  ),
  constraint reservations_no_overlap exclude using gist (
    property_slug with =, daterange(starts_on, ends_on, '[)') with &&
  ) where (status in ('pending', 'approved', 'blocked'))
);

create table public.booking_requests (
  id uuid primary key references public.reservations(id) on delete cascade,
  customer_user_id uuid references public.profiles(id) on delete set null,
  guest_name text not null check (char_length(guest_name) between 2 and 100),
  guest_email text not null check (char_length(guest_email) between 3 and 254),
  guest_phone text not null check (char_length(guest_phone) between 5 and 32),
  guest_count integer not null check (guest_count between 1 and 100),
  message text not null check (char_length(message) <= 2000),
  locale text not null check (locale in ('fi', 'en')),
  terms_version text not null,
  terms_accepted_at timestamptz not null default now(),
  request_hash text not null check (request_hash ~ '^[a-f0-9]{64}$'),
  quote jsonb not null
);

create table public.booking_attempts (
  scope text not null check (scope in ('ip', 'email')),
  bucket bigint not null,
  fingerprint text not null check (fingerprint ~ '^[a-f0-9]{64}$'),
  attempts integer not null default 1,
  expires_at timestamptz not null,
  primary key (scope, bucket, fingerprint)
);

create index booking_attempts_expire on public.booking_attempts(expires_at);

create table public.booking_mail (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.booking_requests(id) on delete cascade,
  kind text not null check (kind in ('owner_new', 'received', 'approved', 'rejected')),
  sent_at timestamptz,
  attempts integer not null default 0,
  available_at timestamptz not null default now(),
  lease_id uuid,
  unique (booking_id, kind)
);

create index booking_mail_due on public.booking_mail(available_at) where sent_at is null;

alter table public.properties enable row level security;
alter table public.pricing_seasons enable row level security;
alter table public.pricing_extras enable row level security;
alter table public.profiles enable row level security;
alter table public.reservations enable row level security;
alter table public.booking_requests enable row level security;
alter table public.booking_attempts enable row level security;
alter table public.booking_mail enable row level security;

revoke all on public.properties, public.pricing_seasons, public.pricing_extras,
  public.profiles, public.reservations, public.booking_requests, public.booking_attempts,
  public.booking_mail from public, anon, authenticated;
grant select on public.properties, public.pricing_seasons, public.pricing_extras to anon, authenticated;
grant select, insert, update, delete on public.properties, public.pricing_seasons,
  public.pricing_extras, public.profiles, public.reservations, public.booking_requests to service_role;
create policy properties_public_read on public.properties for select to anon, authenticated using (true);
create policy pricing_seasons_public_read on public.pricing_seasons for select to anon, authenticated using (true);
create policy pricing_extras_public_read on public.pricing_extras for select to anon, authenticated using (active);

create function public.booking_catalog(p_slug text)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'slug', p.slug, 'status', p.status, 'capacity', p.capacity, 'unit', p.price_unit,
    'baseCents', p.base_price_cents, 'minimum', p.minimum_units, 'vatRate', p.vat_rate,
    'pickupTime', to_char(p.pickup_time, 'HH24:MI'), 'returnTime', to_char(p.return_time, 'HH24:MI'),
    'seasons', coalesce((
      select jsonb_agg(jsonb_build_object(
        'nameFi', s.name_fi, 'nameEn', s.name_en, 'startsOn', s.starts_on,
        'endsOn', s.ends_on, 'cents', s.price_cents, 'minimum', s.minimum_units
      ) order by s.starts_on)
      from public.pricing_seasons s
      where s.property_slug = p.slug and s.ends_on > (now() at time zone 'Europe/Helsinki')::date
    ), '[]'::jsonb),
    'extras', coalesce((
      select jsonb_agg(jsonb_build_object(
        'code', e.code, 'nameFi', e.name_fi, 'nameEn', e.name_en,
        'cents', e.price_cents, 'charge', e.charge_type
      ) order by e.code)
      from public.pricing_extras e where e.property_slug = p.slug and e.active
    ), '[]'::jsonb)
  ) from public.properties p where p.slug = p_slug;
$$;

create function public.booking_availability(p_slug text, p_start date, p_end date)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('startsOn', r.starts_on, 'endsOn', r.ends_on)
                           order by r.starts_on), '[]'::jsonb)
  from public.reservations r
  where p_end > p_start and p_end - p_start <= 93
    and r.property_slug = p_slug and r.status in ('pending', 'approved', 'blocked')
    and daterange(r.starts_on, r.ends_on, '[)') && daterange(p_start, p_end, '[)');
$$;

-- Monetary values are stored and calculated in cents, with VAT already included.
create function public.booking_quote(
  p_slug text, p_start date, p_end date, p_guests integer, p_extras text[]
)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  property public.properties%rowtype;
  today date := (now() at time zone 'Europe/Helsinki')::date;
  units integer;
  required_units integer;
  rental_cents bigint;
  extras_cents bigint;
  extras_data jsonb;
  total_cents bigint;
begin
  select * into property from public.properties where slug = p_slug;
  if not found or property.status <> 'active' then
    return jsonb_build_object('error', 'closed');
  end if;

  if p_start is null or p_end is null or p_start < today or p_end <= p_start
    or p_end > (today + interval '24 months')::date or p_end - p_start > 60 then
    return jsonb_build_object('error', 'dates');
  end if;
  if p_guests is null or p_guests < 1 or p_guests > property.capacity then
    return jsonb_build_object('error', 'guests');
  end if;
  if p_extras is null or cardinality(p_extras) > 20 or
    cardinality(p_extras) <> (
      select count(*) from public.pricing_extras e
      where e.property_slug = p_slug and e.active and e.code = any(p_extras)
    ) then
    return jsonb_build_object('error', 'extras');
  end if;

  units := p_end - p_start;
  select sum(coalesce(s.price_cents, property.base_price_cents)),
         max(coalesce(s.minimum_units, property.minimum_units))
  into rental_cents, required_units
  from generate_series(0, units - 1) as day_offset(n)
  left join public.pricing_seasons s
    on s.property_slug = p_slug and p_start + day_offset.n >= s.starts_on
      and p_start + day_offset.n < s.ends_on;

  if units < required_units then
    return jsonb_build_object('error', 'minimum', 'minimum', required_units);
  end if;
  if exists (
    select 1 from public.reservations r where r.property_slug = p_slug
       and r.status in ('pending', 'approved', 'blocked')
       and daterange(r.starts_on, r.ends_on, '[)') && daterange(p_start, p_end, '[)')
  ) then
    return jsonb_build_object('error', 'unavailable');
  end if;

  select coalesce(sum(item.cents), 0), coalesce(jsonb_agg(jsonb_build_object(
      'code', item.code, 'nameFi', item.name_fi, 'nameEn', item.name_en, 'cents', item.cents
    ) order by item.code), '[]'::jsonb)
  into extras_cents, extras_data
  from (
    select e.code, e.name_fi, e.name_en, e.price_cents::bigint * case e.charge_type
      when 'per_unit' then units when 'per_person' then p_guests else 1 end as cents
    from public.pricing_extras e where e.property_slug = p_slug and e.active and e.code = any(p_extras)
  ) item;

  total_cents := rental_cents + extras_cents;
  return jsonb_build_object(
    'unit', property.price_unit, 'units', units, 'rentalCents', rental_cents, 'extras', extras_data,
    'totalCents', total_cents, 'vatRate', property.vat_rate,
    'vatCents', total_cents - round(total_cents * 100 / (100 + property.vat_rate)),
    'pickupTime', to_char(property.pickup_time, 'HH24:MI'), 'returnTime', to_char(property.return_time, 'HH24:MI')
  );
end;
$$;

create function public.booking_rate_limit(p_ip text, p_email text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  seconds bigint := extract(epoch from now())::bigint;
  ip_count integer;
  email_count integer;
begin
  delete from public.booking_attempts where expires_at < now();

  insert into public.booking_attempts as a(scope, bucket, fingerprint, expires_at)
  values ('ip', seconds / 600, p_ip, now() + interval '10 minutes')
  on conflict (scope, bucket, fingerprint) do update set attempts = least(a.attempts + 1, 11)
  returning attempts into ip_count;
  if ip_count > 10 then return false; end if;

  insert into public.booking_attempts as a(scope, bucket, fingerprint, expires_at)
  values ('email', seconds / 3600, p_email, now() + interval '1 hour')
  on conflict (scope, bucket, fingerprint) do update set attempts = least(a.attempts + 1, 5)
  returning attempts into email_count;
  return email_count <= 4;
end;
$$;

create function public.submit_booking_request(
  p_id uuid, p_hash text, p_slug text, p_start date, p_end date, p_guests integer,
  p_extras text[], p_total_cents bigint, p_name text, p_email text, p_phone text,
  p_message text, p_locale text, p_terms_version text
)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  existing_hash text;
  price jsonb;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_id::text, 0));
  select request_hash into existing_hash from public.booking_requests where id = p_id;
  if found then
    if existing_hash <> p_hash then return jsonb_build_object('error', 'requestMismatch'); end if;
    return jsonb_build_object('id', p_id);
  end if;

  price := public.booking_quote(p_slug, p_start, p_end, p_guests, p_extras);
  if price ? 'error' then return price; end if;
  if (price->>'totalCents')::bigint is distinct from p_total_cents then
    return jsonb_build_object('error', 'priceChanged');
  end if;

  insert into public.reservations (id, property_slug, starts_on, ends_on, kind, status)
  values (p_id, p_slug, p_start, p_end, 'booking', 'pending');
  insert into public.booking_requests(
    id, guest_name, guest_email, guest_phone, guest_count, message, locale, terms_version, request_hash, quote
  ) values (p_id, p_name, p_email, p_phone, p_guests, p_message, p_locale, p_terms_version, p_hash, price);
  insert into public.booking_mail(booking_id, kind) values (p_id, 'owner_new'), (p_id, 'received');
  return jsonb_build_object('id', p_id);
exception when exclusion_violation then
  return jsonb_build_object('error', 'unavailable');
end;
$$;

create function public.queue_booking_status_mail()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.booking_mail(booking_id, kind) values (new.id, new.status)
  on conflict (booking_id, kind) do nothing;
  return new;
end;
$$;

create trigger booking_status_mail after update of status on public.reservations
for each row when (new.kind = 'booking' and new.status in ('approved', 'rejected') and old.status is distinct from new.status)
execute function public.queue_booking_status_mail();

create function public.claim_booking_mail(p_booking uuid default null)
returns jsonb language sql volatile security definer set search_path = '' as $$
  with due as (
    select m.id from public.booking_mail m
    where m.sent_at is null and m.available_at <= now()
      and (p_booking is null or m.booking_id = p_booking)
    order by m.available_at, m.id limit 10 for update skip locked
  ), leased as (
    update public.booking_mail m set lease_id = gen_random_uuid(), attempts = least(m.attempts + 1, 1000),
      available_at = now() + interval '2 minutes'
    from due d where m.id = d.id returning m.*
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', m.id, 'lease', m.lease_id, 'kind', m.kind, 'bookingId', m.booking_id,
    'locale', b.locale, 'guestName', b.guest_name, 'guestEmail', b.guest_email,
    'startsOn', r.starts_on, 'endsOn', r.ends_on, 'totalCents', b.quote->'totalCents',
    'nameFi', p.name_fi, 'nameEn', p.name_en
  )), '[]'::jsonb)
  from leased m join public.booking_requests b on b.id = m.booking_id
  join public.reservations r on r.id = b.id join public.properties p on p.slug = r.property_slug;
$$;

create function public.finish_booking_mail(p_id uuid, p_lease uuid, p_sent boolean)
returns void language sql volatile security definer set search_path = '' as $$
  update public.booking_mail set
    sent_at = case when p_sent then now() else null end,
    available_at = case when p_sent then now() else now() + make_interval(mins => least(attempts * 5, 60)) end,
    lease_id = null
  where id = p_id and lease_id = p_lease and sent_at is null;
$$;

revoke execute on function
  public.booking_catalog(text), public.booking_availability(text, date, date),
  public.booking_quote(text, date, date, integer, text[]),
  public.booking_rate_limit(text, text),
  public.submit_booking_request(uuid, text, text, date, date, integer, text[], bigint, text, text, text, text, text, text),
  public.queue_booking_status_mail(), public.claim_booking_mail(uuid),
  public.finish_booking_mail(uuid, uuid, boolean)
  from public, anon, authenticated;

grant execute on function public.booking_catalog(text), public.booking_availability(text, date, date)
  to anon, authenticated, service_role;
grant execute on function public.booking_quote(text, date, date, integer, text[]),
  public.booking_rate_limit(text, text),
  public.submit_booking_request(uuid, text, text, date, date, integer, text[], bigint, text, text, text, text, text, text),
  public.claim_booking_mail(uuid), public.finish_booking_mail(uuid, uuid, boolean)
  to service_role;

commit;
