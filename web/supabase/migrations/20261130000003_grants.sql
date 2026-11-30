-- Rechten voor de server-sleutel (service_role).
-- Nieuwere Supabase-projecten geven tabellen niet meer automatisch vrij via de Data API,
-- waardoor de server "permission denied for table ..." krijgt. De webshop-server gebruikt
-- uitsluitend de service_role; anon/authenticated krijgen hier bewust niets extra's bij.

grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
