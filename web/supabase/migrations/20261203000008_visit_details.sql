-- Bezoekersteller uitbreiden: stad, land, apparaat en bron (bijv. ?bron=flyer).
-- Stad en land komen van Vercel (geschat uit het IP-adres); het IP-adres zelf slaan we niet op.
-- Draai dit na 20261201000005_page_views.sql. Veilig om vaker te draaien.

alter table public.page_views add column if not exists country text;
alter table public.page_views add column if not exists city text;
alter table public.page_views add column if not exists device text;
alter table public.page_views add column if not exists source text;

-- Unieke bezoekers per stad (alleen bekende steden).
create or replace function public.visit_top_cities(p_days integer, p_limit integer)
returns table (city text, country text, visitors bigint)
language sql stable
as $$
  select coalesce(v.city, 'onbekend'), coalesce(v.country, '?'), count(distinct (v.day, v.visitor_hash))
  from public.page_views v
  where v.day > (now() at time zone 'Europe/Amsterdam')::date - p_days
  group by 1, 2
  order by 3 desc
  limit p_limit;
$$;

-- Unieke bezoekers per apparaat (mobiel / tablet / computer).
create or replace function public.visit_devices(p_days integer)
returns table (device text, visitors bigint)
language sql stable
as $$
  select coalesce(v.device, 'onbekend'), count(distinct (v.day, v.visitor_hash))
  from public.page_views v
  where v.day > (now() at time zone 'Europe/Amsterdam')::date - p_days
  group by 1
  order by 2 desc;
$$;

-- Unieke bezoekers per bron-label uit de link (?bron=flyer, ?bron=whatsapp, utm_source=...).
create or replace function public.visit_top_sources(p_days integer, p_limit integer)
returns table (source text, visitors bigint)
language sql stable
as $$
  select v.source, count(distinct (v.day, v.visitor_hash))
  from public.page_views v
  where v.day > (now() at time zone 'Europe/Amsterdam')::date - p_days and v.source is not null
  group by 1
  order by 2 desc
  limit p_limit;
$$;

grant execute on function public.visit_top_cities(integer, integer) to service_role;
grant execute on function public.visit_devices(integer) to service_role;
grant execute on function public.visit_top_sources(integer, integer) to service_role;
revoke execute on function public.visit_top_cities(integer, integer) from public, anon, authenticated;
revoke execute on function public.visit_devices(integer) from public, anon, authenticated;
revoke execute on function public.visit_top_sources(integer, integer) from public, anon, authenticated;
