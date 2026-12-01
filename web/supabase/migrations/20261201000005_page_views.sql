-- Bezoekers tellen zonder cookies.
-- Per paginaweergave: de dag (Nederlandse tijd), een anonieme bezoekerscode en de pagina.
-- De bezoekerscode is een hash van een geheime sleutel + datum + IP + browser; hij verandert elke dag
-- en is niet terug te rekenen. IP-adressen worden NIET opgeslagen.

create table if not exists public.page_views (
  id bigint generated always as identity primary key,
  day date not null,
  visitor_hash text not null,
  path text not null,
  referrer_host text,
  created_at timestamptz not null default now()
);
create index if not exists page_views_day_idx on public.page_views (day);
create index if not exists page_views_day_visitor_idx on public.page_views (day, visitor_hash);

-- Alleen de server (service_role) mag erbij; bezoekers via de publieke sleutel niet.
alter table public.page_views enable row level security;

-- Unieke bezoekers en weergaven per dag over de laatste p_days dagen (vandaag meegeteld).
create or replace function public.visit_daily(p_days integer)
returns table (day date, visitors bigint, pageviews bigint)
language sql stable
as $$
  select v.day, count(distinct v.visitor_hash), count(*)
  from public.page_views v
  where v.day > (now() at time zone 'Europe/Amsterdam')::date - p_days
  group by v.day
  order by v.day;
$$;

-- Populairste pagina's.
create or replace function public.visit_top_pages(p_days integer, p_limit integer)
returns table (path text, visitors bigint, pageviews bigint)
language sql stable
as $$
  select v.path, count(distinct (v.day, v.visitor_hash)), count(*)
  from public.page_views v
  where v.day > (now() at time zone 'Europe/Amsterdam')::date - p_days
  group by v.path
  order by 2 desc, 3 desc
  limit p_limit;
$$;

-- Waar bezoekers vandaan komen (alleen de websitenaam, bijv. google.com).
create or replace function public.visit_top_referrers(p_days integer, p_limit integer)
returns table (referrer_host text, visitors bigint)
language sql stable
as $$
  select coalesce(v.referrer_host, 'direct'), count(distinct (v.day, v.visitor_hash))
  from public.page_views v
  where v.day > (now() at time zone 'Europe/Amsterdam')::date - p_days
  group by 1
  order by 2 desc
  limit p_limit;
$$;

grant all on public.page_views to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on function public.visit_daily(integer) to service_role;
grant execute on function public.visit_top_pages(integer, integer) to service_role;
grant execute on function public.visit_top_referrers(integer, integer) to service_role;

-- Oude ruwe gegevens hoeven niet eeuwig: na 13 maanden opruimen (handmatig of via cron).
create or replace function public.purge_old_page_views()
returns integer
language sql
as $$
  with d as (delete from public.page_views where day < (now() at time zone 'Europe/Amsterdam')::date - 400 returning 1)
  select count(*)::integer from d;
$$;
grant execute on function public.purge_old_page_views() to service_role;

-- Niet aanroepbaar met de publieke sleutel.
revoke execute on function public.visit_daily(integer) from public, anon, authenticated;
revoke execute on function public.visit_top_pages(integer, integer) from public, anon, authenticated;
revoke execute on function public.visit_top_referrers(integer, integer) from public, anon, authenticated;
revoke execute on function public.purge_old_page_views() from public, anon, authenticated;
