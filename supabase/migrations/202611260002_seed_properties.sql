begin;

insert into public.properties(
  slug, name_fi, name_en, status, capacity, price_unit, base_price_cents,
  minimum_units, vat_rate, pickup_time, return_time
) values
  ('motorhome', 'Sunlight A69', 'Sunlight A69', 'active', 6, 'day', 10000, 2, 25.5, '15:00', '11:00'),
  ('cabin', 'Rukan lomamökki', 'Ruka holiday cabin', 'coming_soon', 8, 'night', 10000, 2, 14, '16:00', '11:00')
on conflict do nothing;

insert into public.pricing_extras(property_slug, code, name_fi, name_en, price_cents, charge_type) values
  ('motorhome', 'cleaning', 'Loppusiivous', 'Final cleaning', 7500, 'per_booking'),
  ('motorhome', 'pet', 'Lemmikki', 'Pet', 3000, 'per_booking'),
  ('motorhome', 'extra-km', 'Lisäkilometripaketti', 'Extra mileage package', 1500, 'per_unit'),
  ('cabin', 'cleaning', 'Loppusiivous', 'Final cleaning', 9500, 'per_booking'),
  ('cabin', 'linen', 'Liinavaatteet', 'Bed linen', 1500, 'per_person')
on conflict do nothing;

with years as (
  select generate_series(extract(year from current_date)::integer - 1,
                         extract(year from current_date)::integer + 2) as y
)
insert into public.pricing_seasons(property_slug, name_fi, name_en, starts_on, ends_on, price_cents, minimum_units)
select 'motorhome', 'Kesäkausi', 'Summer season', make_date(y, 6, 1), make_date(y, 9, 1), 14000, 3 from years
union all
select 'cabin', 'Talvikausi', 'Winter season', make_date(y, 12, 1), make_date(y + 1, 3, 1), 16000, 3 from years
on conflict do nothing;

commit;
