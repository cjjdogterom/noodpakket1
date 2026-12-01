-- Orderverwerking in de admin: Betaald -> Ingepakt -> Verzonden.
-- Voegt de status 'packed' (ingepakt) toe en legt vast wanneer er is ingepakt.

alter table public.orders drop constraint if exists orders_fulfilment_status_check;
alter table public.orders add constraint orders_fulfilment_status_check
  check (fulfilment_status in ('unfulfilled', 'sent', 'packed', 'shipped', 'delivered', 'canceled'));

alter table public.orders add column if not exists packed_at timestamptz;
