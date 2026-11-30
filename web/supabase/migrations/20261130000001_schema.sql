-- Noodpakketten webshop: basisschema
-- Draai lokaal met `supabase db reset` of plak in de SQL-editor van een NIEUW Supabase-project (EU-regio).
-- Alle tabellen hebben Row Level Security aan. De server gebruikt de service-role-sleutel (die RLS omzeilt);
-- de anon-sleutel mag alleen de actieve catalogus lezen.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Catalogus
-- ---------------------------------------------------------------------------
create table public.products (
  id text primary key,                       -- slug uit src/data/catalog.ts
  name text not null,
  category text not null,
  description text not null default '',
  price_cents integer not null check (price_cents >= 0),   -- incl. btw
  vat_rate smallint not null check (vat_rate in (9, 21)),
  shelf_life_months integer check (shelf_life_months is null or shelf_life_months > 0),
  optional_in_configurator boolean not null default true,
  -- Gevaarlijke goederen voor transport (gasaansteker, lithiumaccu, brandbare vaste stof).
  -- Wordt meegegeven aan de fulfilment-adapter zodat de vervoerder het kan afhandelen.
  is_dangerous_goods boolean not null default false,
  dangerous_goods_note text,                 -- bijv. 'UN3480 Li-ion' of 'UN1057 aansteker'
  active boolean not null default true,
  min_stock integer not null default 0 check (min_stock >= 0),     -- onder dit aantal: inkoopvoorstel
  reorder_qty integer not null default 0 check (reorder_qty >= 0), -- voorgestelde bestelhoeveelheid
  supplier text,
  supplier_sku text,
  -- Inkoopprijs EXCL. btw (standaard/laatst bekend). Vertrouwelijk: nooit naar client of publieke API.
  purchase_price_cents integer check (purchase_price_cents is null or purchase_price_cents >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.bundles (
  slug text primary key,
  name text not null,
  subtitle text not null default '',
  persons text not null default '',
  price_cents integer not null check (price_cents >= 0),
  highlight boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.bundle_items (
  bundle_slug text not null references public.bundles(slug) on delete cascade,
  product_id text not null references public.products(id),
  quantity integer not null check (quantity > 0),
  primary key (bundle_slug, product_id)
);

create table public.add_ons (
  id text primary key,
  name text not null,
  description text not null default '',
  price_cents integer not null check (price_cents >= 0),
  vat_rate smallint not null check (vat_rate in (9, 21)),
  active boolean not null default true
);

-- Welke voorraadproducten een add-on verbruikt (leeg = geen voorraadbeheer, bijv. dropship).
create table public.add_on_items (
  add_on_id text not null references public.add_ons(id) on delete cascade,
  product_id text not null references public.products(id),
  quantity integer not null check (quantity > 0),
  primary key (add_on_id, product_id)
);

create table public.subscription_plans (
  id text primary key,
  name text not null,
  price_cents integer not null check (price_cents > 0),
  interval text not null,                    -- Mollie-notatie, bijv. '1 month', '12 months'
  vat_rate smallint not null default 21 check (vat_rate in (9, 21)),
  active boolean not null default true
);

create table public.discount_codes (
  code text primary key,                     -- altijd in HOOFDLETTERS opslaan
  percent_off numeric(5,2) check (percent_off is null or (percent_off > 0 and percent_off <= 100)),
  amount_off_cents integer check (amount_off_cents is null or amount_off_cents > 0),
  active boolean not null default true,
  valid_until timestamptz,
  max_redemptions integer,
  redemptions integer not null default 0,
  created_at timestamptz not null default now(),
  check ((percent_off is null) <> (amount_off_cents is null))
);

-- ---------------------------------------------------------------------------
-- Voorraad (per houdbaarheidsbatch, FEFO)
-- ---------------------------------------------------------------------------
create table public.product_batches (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id),
  batch_code text not null,
  expires_on date,                           -- null = onbeperkt houdbaar
  quantity_received integer not null check (quantity_received >= 0),
  quantity_available integer not null check (quantity_available >= 0),
  -- Werkelijke inkoopprijs van deze batch EXCL. btw. Vertrouwelijk (alleen service-role/admin).
  purchase_price_cents integer check (purchase_price_cents is null or purchase_price_cents >= 0),
  received_at timestamptz not null default now(),
  notes text,
  created_at timestamptz not null default now(),
  unique (product_id, batch_code)
);
create index product_batches_fefo_idx on public.product_batches (product_id, expires_on nulls last, received_at)
  where quantity_available > 0;

-- ---------------------------------------------------------------------------
-- Klanten, orders
-- ---------------------------------------------------------------------------
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  first_name text not null,
  last_name text not null,
  phone text,
  mollie_customer_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index customers_email_idx on public.customers (lower(email));

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id),
  origin_order_id uuid not null,             -- FK hieronder (orders bestaat nog niet)
  plan_id text not null references public.subscription_plans(id),
  status text not null default 'active'
    check (status in ('active', 'past_due', 'paused', 'canceled')),
  amount_cents integer not null,
  interval text not null,
  mollie_customer_id text not null,
  mollie_subscription_id text unique,
  mollie_mandate_id text,
  started_at timestamptz not null default now(),
  next_replacement_at timestamptz not null,
  failed_payment_count integer not null default 0,
  last_failure_reminder_at timestamptz,
  paused_at timestamptz,
  canceled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (origin_order_id)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity (start with 10001) unique,
  kind text not null default 'shop' check (kind in ('shop', 'replacement')),
  customer_id uuid not null references public.customers(id),
  payment_status text not null default 'open'
    check (payment_status in ('open', 'paid', 'failed', 'expired', 'canceled')),
  fulfilment_status text not null default 'unfulfilled'
    check (fulfilment_status in ('unfulfilled', 'sent', 'shipped', 'delivered', 'canceled')),
  -- bedragen in centen, incl. btw
  subtotal_cents integer not null,
  discount_cents integer not null default 0,
  shipping_cents integer not null default 0,
  total_cents integer not null,
  vat_9_cents integer not null default 0,
  vat_21_cents integer not null default 0,
  refunded_cents integer not null default 0,
  currency text not null default 'EUR',
  discount_code text references public.discount_codes(code),
  -- snapshot van klant- en adresgegevens op het moment van bestellen
  email text not null,
  first_name text not null,
  last_name text not null,
  phone text,
  street text not null,
  house_number text not null,
  postal_code text not null,
  city text not null,
  country text not null check (country in ('NL', 'BE')),
  -- betaling
  mollie_payment_id text unique,
  mollie_customer_id text,
  subscription_plan_id text references public.subscription_plans(id),
  subscription_id uuid references public.subscriptions(id),   -- bij vervangorders
  paid_at timestamptz,
  -- vervolgstappen
  stock_deducted_at timestamptz,
  invoice_ref text,
  fulfilment_ref text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_customer_idx on public.orders (customer_id);
create index orders_created_idx on public.orders (created_at desc);
create index orders_status_idx on public.orders (payment_status, fulfilment_status);

alter table public.subscriptions
  add constraint subscriptions_origin_order_fk foreign key (origin_order_id) references public.orders(id);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  line_type text not null check (line_type in ('bundle', 'addon', 'subscription', 'product')),
  ref_id text not null,                      -- bundle-slug, add-on-id, plan-id of product-id
  name text not null,
  quantity integer not null check (quantity > 0),
  unit_price_cents integer not null,
  total_cents integer not null,
  gross_9_cents integer not null default 0,  -- deel van total_cents tegen 9%
  gross_21_cents integer not null default 0, -- deel van total_cents tegen 21%
  vat_cents integer not null default 0,
  excluded_product_ids text[] not null default '{}',
  -- voorraadcomponenten voor de HELE regel: [{ "productId": "...", "quantity": n }]
  components jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index order_items_order_idx on public.order_items (order_id);

-- Idempotente vervolgstappen na betaling (voorraad, factuur, fulfilment, mail, abonnement).
create table public.order_steps (
  order_id uuid not null references public.orders(id) on delete cascade,
  step text not null,
  status text not null check (status in ('running', 'done', 'failed')),
  attempts integer not null default 1,
  result text,
  last_error text,
  updated_at timestamptz not null default now(),
  primary key (order_id, step)
);

create table public.subscription_payments (
  mollie_payment_id text primary key,
  subscription_id uuid not null references public.subscriptions(id),
  status text not null,
  amount_cents integer not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider text not null,
  external_ref text,
  carrier text,
  tracking_code text,
  tracking_url text,
  status text not null default 'created' check (status in ('created', 'shipped', 'delivered', 'returned')),
  shipped_at timestamptz,
  delivered_at timestamptz,
  tracking_mail_sent_at timestamptz,
  review_invite_sent_at timestamptz,
  created_at timestamptz not null default now(),
  unique (provider, external_ref)
);
create index shipments_order_idx on public.shipments (order_id);

create table public.inventory_movements (
  id bigint generated always as identity primary key,
  product_id text not null references public.products(id),
  batch_id uuid references public.product_batches(id),
  order_id uuid references public.orders(id),
  kind text not null check (kind in ('receipt', 'sale', 'backorder', 'adjustment', 'return', 'writeoff')),
  quantity integer not null,                 -- negatief = de deur uit
  note text,
  expiry_reminder_sent_at timestamptz,       -- houdbaarheidsherinnering verstuurd
  replaced_by_order_id uuid references public.orders(id),  -- vervangen via abonnement
  created_at timestamptz not null default now()
);
create index inventory_movements_order_idx on public.inventory_movements (order_id);
create index inventory_movements_product_idx on public.inventory_movements (product_id, created_at desc);

create table public.b2b_leads (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  name text not null,
  email text not null,
  phone text,
  employees text not null,
  message text not null,
  ip_hash text,
  status text not null default 'new' check (status in ('new', 'contacted', 'won', 'lost')),
  created_at timestamptz not null default now()
);
create index b2b_leads_ip_idx on public.b2b_leads (ip_hash, created_at desc);

-- ---------------------------------------------------------------------------
-- updated_at-triggers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger products_updated before update on public.products for each row execute function public.set_updated_at();
create trigger bundles_updated before update on public.bundles for each row execute function public.set_updated_at();
create trigger customers_updated before update on public.customers for each row execute function public.set_updated_at();
create trigger orders_updated before update on public.orders for each row execute function public.set_updated_at();
create trigger subscriptions_updated before update on public.subscriptions for each row execute function public.set_updated_at();
create trigger subscription_payments_updated before update on public.subscription_payments for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Voorraadoverzicht
-- ---------------------------------------------------------------------------
create or replace view public.stock_levels
with (security_invoker = true) as
select
  p.id as product_id,
  p.name,
  p.min_stock,
  p.reorder_qty,
  p.active,
  coalesce(sum(b.quantity_available) filter (where b.expires_on is null or b.expires_on > current_date), 0)::integer as available,
  coalesce(sum(b.quantity_available) filter (where b.expires_on is not null and b.expires_on > current_date
                                               and b.expires_on <= current_date + interval '6 months'), 0)::integer as expiring_6m,
  coalesce(sum(b.quantity_available) filter (where b.expires_on is not null and b.expires_on <= current_date), 0)::integer as expired,
  min(b.expires_on) filter (where b.quantity_available > 0 and b.expires_on > current_date) as first_expiry
from public.products p
left join public.product_batches b on b.product_id = p.id
group by p.id;

-- ---------------------------------------------------------------------------
-- Functies (aangeroepen met de service-role via supabase.rpc)
-- ---------------------------------------------------------------------------

-- Claimt een vervolgstap. Geeft true als de aanroeper hem mag uitvoeren:
-- nieuw, eerder mislukt, of 'running' maar langer dan p_stale_seconds geleden (vastgelopen).
create or replace function public.claim_order_step(p_order_id uuid, p_step text, p_stale_seconds integer default 300)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_claimed boolean := false;
begin
  insert into order_steps (order_id, step, status)
  values (p_order_id, p_step, 'running')
  on conflict (order_id, step) do nothing;
  if found then
    return true;
  end if;

  update order_steps
     set status = 'running', attempts = attempts + 1, updated_at = now()
   where order_id = p_order_id and step = p_step
     and (status = 'failed' or (status = 'running' and updated_at < now() - make_interval(secs => p_stale_seconds)))
  returning true into v_claimed;

  return coalesce(v_claimed, false);
end $$;

-- Boekt de voorraad van een betaalde order af volgens FEFO (first expired, first out).
-- Idempotent: tweede aanroep doet niets. Tekorten worden als 'backorder' geregistreerd
-- (de betaling is dan al binnen; de eigenaar krijgt een voorraadalert).
create or replace function public.deduct_stock_fefo(p_order_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order orders%rowtype;
  v_component record;
  v_batch record;
  v_remaining integer;
  v_take integer;
  v_shortages jsonb := '[]'::jsonb;
begin
  select * into v_order from orders where id = p_order_id for update;
  if not found then
    raise exception 'order % bestaat niet', p_order_id;
  end if;
  if v_order.stock_deducted_at is not null then
    return jsonb_build_object('alreadyDone', true, 'shortages', '[]'::jsonb);
  end if;
  if v_order.payment_status <> 'paid' then
    raise exception 'order % is niet betaald', p_order_id;
  end if;

  for v_component in
    select c->>'productId' as product_id, sum((c->>'quantity')::integer) as quantity
      from order_items oi, jsonb_array_elements(oi.components) c
     where oi.order_id = p_order_id
     group by 1
  loop
    v_remaining := v_component.quantity;

    for v_batch in
      select id, quantity_available
        from product_batches
       where product_id = v_component.product_id
         and quantity_available > 0
         and (expires_on is null or expires_on > current_date)
       order by expires_on asc nulls last, received_at asc
       for update
    loop
      exit when v_remaining <= 0;
      v_take := least(v_remaining, v_batch.quantity_available);
      update product_batches set quantity_available = quantity_available - v_take where id = v_batch.id;
      insert into inventory_movements (product_id, batch_id, order_id, kind, quantity)
      values (v_component.product_id, v_batch.id, p_order_id, 'sale', -v_take);
      v_remaining := v_remaining - v_take;
    end loop;

    if v_remaining > 0 then
      insert into inventory_movements (product_id, batch_id, order_id, kind, quantity, note)
      values (v_component.product_id, null, p_order_id, 'backorder', -v_remaining, 'onvoldoende voorraad bij betaling');
      v_shortages := v_shortages || jsonb_build_object('productId', v_component.product_id, 'missing', v_remaining);
    end if;
  end loop;

  update orders set stock_deducted_at = now() where id = p_order_id;
  return jsonb_build_object('alreadyDone', false, 'shortages', v_shortages);
end $$;

-- Nieuwe batch ontvangen (admin): batch + voorraadmutatie in één transactie.
create or replace function public.receive_batch(
  p_product_id text, p_batch_code text, p_expires_on date, p_quantity integer,
  p_purchase_price_cents integer default null, p_notes text default null
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if p_quantity <= 0 then
    raise exception 'aantal moet groter dan 0 zijn';
  end if;
  insert into product_batches (product_id, batch_code, expires_on, quantity_received, quantity_available, purchase_price_cents, notes)
  values (p_product_id, p_batch_code, p_expires_on, p_quantity, p_quantity, p_purchase_price_cents, p_notes)
  returning id into v_id;
  insert into inventory_movements (product_id, batch_id, kind, quantity, note)
  values (p_product_id, v_id, 'receipt', p_quantity, p_notes);
  return v_id;
end $$;

-- Kortingscode verzilveren (atomisch, respecteert max_redemptions).
create or replace function public.redeem_discount_code(p_code text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ok boolean := false;
begin
  update discount_codes
     set redemptions = redemptions + 1
   where code = upper(p_code) and active
     and (valid_until is null or valid_until > now())
     and (max_redemptions is null or redemptions < max_redemptions)
  returning true into v_ok;
  return coalesce(v_ok, false);
end $$;

-- Legt de status van een abonnementsbetaling vast en geeft de vorige status terug (null = nieuw).
create or replace function public.record_subscription_payment(
  p_mollie_payment_id text, p_subscription_id uuid, p_status text, p_amount_cents integer
) returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prev text;
begin
  insert into subscription_payments (mollie_payment_id, subscription_id, status, amount_cents)
  values (p_mollie_payment_id, p_subscription_id, p_status, p_amount_cents)
  on conflict (mollie_payment_id) do nothing;
  if found then
    return null;
  end if;
  select status into v_prev from subscription_payments where mollie_payment_id = p_mollie_payment_id for update;
  update subscription_payments set status = p_status where mollie_payment_id = p_mollie_payment_id;
  return v_prev;
end $$;

-- Deze functies alleen voor de service-role, niet voor anon/authenticated.
revoke all on function public.claim_order_step(uuid, text, integer) from public, anon, authenticated;
revoke all on function public.deduct_stock_fefo(uuid) from public, anon, authenticated;
revoke all on function public.receive_batch(text, text, date, integer, integer, text) from public, anon, authenticated;
revoke all on function public.redeem_discount_code(text) from public, anon, authenticated;
revoke all on function public.record_subscription_payment(text, uuid, text, integer) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security: alles dicht, behalve lezen van de actieve catalogus.
-- ---------------------------------------------------------------------------
alter table public.products enable row level security;
alter table public.bundles enable row level security;
alter table public.bundle_items enable row level security;
alter table public.add_ons enable row level security;
alter table public.add_on_items enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.discount_codes enable row level security;
alter table public.product_batches enable row level security;
alter table public.customers enable row level security;
alter table public.subscriptions enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_steps enable row level security;
alter table public.subscription_payments enable row level security;
alter table public.shipments enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.b2b_leads enable row level security;

create policy "catalogus publiek leesbaar" on public.products for select to anon, authenticated using (active);
-- Kolomrechten: anon/authenticated zien GEEN inkoopprijzen, leveranciers of voorraadparameters.
revoke select on public.products from anon, authenticated;
grant select (id, name, category, description, price_cents, vat_rate, shelf_life_months,
              optional_in_configurator, is_dangerous_goods, active)
  on public.products to anon, authenticated;
revoke all on public.product_batches from anon, authenticated;
create policy "pakketten publiek leesbaar" on public.bundles for select to anon, authenticated using (active);
create policy "pakketinhoud publiek leesbaar" on public.bundle_items for select to anon, authenticated using (true);
create policy "add-ons publiek leesbaar" on public.add_ons for select to anon, authenticated using (active);
create policy "abonnementen publiek leesbaar" on public.subscription_plans for select to anon, authenticated using (active);
-- Geen policies voor de overige tabellen: alleen de service-role (server) kan erbij.

revoke all on public.stock_levels from anon, authenticated;
